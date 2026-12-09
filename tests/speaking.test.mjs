import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import { createServer } from "vite";

const server = await createServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, ws: false },
});
after(() => server.close());
const { handleSpeakingFeedback } = await server.ssrLoadModule("/api/speaking-feedback.ts");
const { speakingCriteria, speakingTotal, isSpeakingFeedback } = await server.ssrLoadModule(
  "/src/speaking-feedback.ts",
);
const { defaultProfile, emptyProgress, readBackup } = await server.ssrLoadModule("/src/storage.ts");

const task = { prompt: "Explain a habit you changed.", level: "B2" };
const testKey = "bloom-gemini-fixture-only";
const localApi = "https://bloom.example/api/speaking-feedback";
const testCookie = `__Secure-bloom-gemini=${testKey}`;
const geminiModel = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite";
const sample = () => ({
  version: 1,
  duration: 4,
  status: "assessed",
  transcript: "I changed my routine. Now I walk to work.",
  priority: "Nói thêm lý do cụ thể.",
  criteria: Object.fromEntries(
    speakingCriteria.map(([id]) => [
      id,
      {
        score: 3,
        quote: "I changed my routine",
        feedback: "Ý chính rõ.",
        drill: "Nói thêm một ví dụ.",
        second: 0,
      },
    ]),
  ),
  corrections: [],
});

function wave(seconds) {
  const samples = Math.round(seconds * 16_000);
  const data = Buffer.alloc(44 + samples * 2);
  data.write("RIFF", 0);
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(16000, 24);
  data.writeUInt32LE(32000, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(data.length - 44, 40);
  return new Blob([data], { type: "audio/wav" });
}

function request(audio = wave(4), cookie = testCookie) {
  const form = new FormData();
  form.set("task", JSON.stringify(task));
  form.set("audio", audio, "test.wav");
  return new Request(localApi, {
    method: "POST",
    headers: { cookie },
    body: form,
  });
}

function geminiResult(value) {
  return Response.json({
    candidates: [{ content: { parts: [
      { thought: true, text: "Internal part ignored by the client." },
      { text: JSON.stringify(value) },
    ] } }],
  });
}

test("speaking scores require evidence in each of six criteria", () => {
  const report = sample();
  assert.ok(isSpeakingFeedback(report));
  assert.equal(speakingTotal(report), 75);
  report.criteria.pronunciation.score = null;
  assert.equal(speakingTotal(report), undefined);
  report.criteria.fluency.second = 5;
  assert.equal(isSpeakingFeedback(report), false);
});

test("the compiled speaking handler loads with Node's runtime module resolution", async () => {
  const out = await mkdtemp(join(tmpdir(), "bloom-speaking-"));
  try {
    await writeFile(join(out, "package.json"), '{"type":"module"}');
    for (const path of ["api/speaking-feedback", "src/speaking-feedback", "src/writing-feedback"]) {
      const source = await readFile(new URL(`../${path}.ts`, import.meta.url), "utf8");
      const destination = join(out, `${path}.js`);
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      }).outputText);
    }
    const { default: handler } = await import(pathToFileURL(join(out, "api/speaking-feedback.js")).href);
    const response = await handler.fetch(new Request(localApi, { method: "HEAD" }));
    assert.equal(response.status, 405);
  } finally {
    await rm(out, { recursive: true, force: true });
  }
});

test("speaking endpoint rejects invalid method, credentials or duration before any provider request", async (t) => {
  const provider = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("Unexpected provider request");
  });
  assert.equal(
    (await handleSpeakingFeedback(new Request(localApi, { method: "HEAD" }))).status,
    405,
  );
  assert.equal((await handleSpeakingFeedback(request(wave(4), ""))).status, 401);
  assert.equal((await handleSpeakingFeedback(request(wave(1)))).status, 422);
  assert.equal(provider.mock.callCount(), 0);
});

test("Gemini settings verify and save a browser-only key, hide it from status and delete it", async (t) => {
  const provider = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, geminiModel);
    assert.equal(init.headers["x-goog-api-key"], testKey);
    assert.equal(init.body, undefined);
    return Response.json({ name: "models/gemini-3.5-flash-lite" });
  });
  const settings = (method, origin = "https://bloom.example", key = testKey) => new Request(localApi, {
    method,
    headers: { origin, cookie: testCookie, "Content-Type": "application/json" },
    body: method === "PUT" ? JSON.stringify({ key }) : undefined,
  });

  assert.deepEqual(await (await handleSpeakingFeedback(new Request(localApi))).json(), { configured: false });
  assert.equal((await handleSpeakingFeedback(settings("PUT", "https://other.example"))).status, 403);
  assert.equal((await handleSpeakingFeedback(settings("PUT", undefined, "invalid"))).status, 400);
  assert.equal(provider.mock.callCount(), 0);
  const put = await handleSpeakingFeedback(settings("PUT"));
  assert.equal(put.status, 200);
  assert.match(put.headers.get("set-cookie"), /Path=\/api\/speaking-feedback; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000/);
  assert.deepEqual(await put.json(), { configured: true });
  assert.deepEqual(await (await handleSpeakingFeedback(settings("GET"))).json(), { configured: true });
  const remove = await handleSpeakingFeedback(settings("DELETE"));
  assert.equal(remove.status, 200);
  assert.match(remove.headers.get("set-cookie"), /Max-Age=0/);
  assert.deepEqual(await remove.json(), { configured: false });
  assert.equal(provider.mock.callCount(), 1);
  provider.mock.mockImplementation(async () => new Response(null, { status: 400 }));
  const denied = await handleSpeakingFeedback(settings("PUT"));
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("set-cookie"), null);
});

test("speaking API sends audio and prompt once, removes unsupported quotations and returns a checked report", async (t) => {
  const report = sample();
  report.criteria.task.quote = "An invented sentence";
  report.corrections = [
    { heard: "I changed my routine", better: "I changed my morning routine.", why: "Cụ thể hơn." },
    { heard: "An invented sentence", better: "An alternative.", why: "Không có trong bản thu." },
  ];
  const provider = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, `${geminiModel}:generateContent`);
    assert.equal(init.headers["x-goog-api-key"], testKey);
    const body = JSON.parse(init.body);
    const [prompt, audio] = body.contents[0].parts;
    assert.match(body.systemInstruction.parts[0].text, /intelligibility of pronunciation/);
    assert.deepEqual(JSON.parse(prompt.text), { ...task, durationSeconds: 4 });
    assert.equal(audio.inlineData.mimeType, "audio/wav");
    assert.equal(Buffer.from(audio.inlineData.data, "base64").toString("ascii", 0, 4), "RIFF");
    assert.equal(body.generationConfig.responseMimeType, "application/json");
    assert.deepEqual(body.generationConfig.responseJsonSchema.properties.criteria.required,
      speakingCriteria.map(([id]) => id));
    assert.equal(JSON.stringify(body).includes(testKey), false);
    return geminiResult(report);
  });
  const response = await handleSpeakingFeedback(request());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  const grade = await response.json();
  assert.equal(grade.criteria.task.quote, "");
  assert.equal(grade.corrections.length, 1);
  assert.equal(speakingTotal(grade), 75);
  assert.equal(provider.mock.callCount(), 1);
});

test("provider quota and insufficient speech produce a recoverable status", async (t) => {
  const provider = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 429 }),
  );
  assert.equal((await handleSpeakingFeedback(request())).status, 429);
  provider.mock.mockImplementation(async () =>
    geminiResult({ status: "insufficient" }),
  );
  assert.equal((await handleSpeakingFeedback(request())).status, 422);
});

test("speaking reports restore with audio in existing backup format", async () => {
  const progress = {
    ...emptyProgress,
    attempts: [
      {
        id: "speaking-fixture",
        title: "Habits",
        type: "speaking",
        level: "B2",
        date: "2026-12-06T12:00:00Z",
        seconds: 20,
        audio: "data:audio/wav;base64,UklGRg==",
        speakingTask: task,
        speakingFeedback: sample(),
      },
    ],
  };
  const file = new File(
    [JSON.stringify({ version: 1, profile: defaultProfile, progress })],
    "backup.json",
  );
  const restored = await readBackup(file);
  const attempt = restored.progress.attempts[0];
  assert.equal(attempt.audio.type, "audio/wav");
  assert.equal(attempt.speakingTask.prompt, task.prompt);
  assert.equal(speakingTotal(attempt.speakingFeedback), 75);
});

test("Writing uses the Gemini cookie and returns grounded corrections with separate response notes", async (t) => {
  const { isWritingFeedback, writingTotal } = await server.ssrLoadModule("/src/writing-feedback.ts");
  const writing = {
    ...task,
    limit: "1–5 từ mỗi ô",
    parts: [
      { prompt: "How often?", min: 1, max: 5, answer: "Evry weekday" },
      { prompt: "Where?", min: 1, max: 5, answer: "At work" },
    ],
  };
  const result = {
    criteria: Object.fromEntries(
      ["task", "register", "grammar", "vocabulary", "cohesion", "mechanics"].map((id) =>
        [id, { score: id === "task" ? 4 : 2, feedback: "Có ví dụ để sửa." }]),
    ),
    notes: ["Sửa chính tả.", "Đã trả lời đúng câu hỏi."],
    priority: "Kiểm tra chính tả.",
    corrections: [
      { part: 0, original: "Evry weekday", better: "Every weekday", why: "Thiếu chữ e." },
      { part: 0, original: "At work", better: "In the office", why: "Không đúng ô." },
    ],
  };
  const requestWriting = (cookie, value = writing) => new Request(localApi, {
    method: "POST", headers: { cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ writing: value }),
  });
  const provider = t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, `${geminiModel}:generateContent`);
    assert.equal(init.headers["x-goog-api-key"], testKey);
    const payload = JSON.parse(init.body);
    const parts = payload.contents[0].parts;
    assert.equal(parts.length, 1);
    assert.deepEqual(JSON.parse(parts[0].text).parts.map((part) => part.words), [2, 2]);
    assert.equal(payload.generationConfig.responseJsonSchema.properties.notes.type, "array");
    return geminiResult(result);
  });
  assert.equal((await handleSpeakingFeedback(requestWriting(""))).status, 401);
  assert.equal((await handleSpeakingFeedback(requestWriting(testCookie, { ...writing, parts: [] }))).status, 400);
  assert.equal(provider.mock.callCount(), 0);
  const response = await handleSpeakingFeedback(requestWriting(testCookie));
  assert.equal(response.status, 200);
  const report = await response.json();
  assert.ok(isWritingFeedback(report));
  assert.deepEqual(report.corrections, result.corrections.slice(0, 1));
  assert.deepEqual(report.notes, result.notes);
  assert.equal(report.criteria.register.score, null);
  assert.equal(writingTotal(report), 67);
});
