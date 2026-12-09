import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { createServer } from "vite";

const loader = await createServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, ws: false },
});
after(() => loader.close());
const { examObjectiveGroups, examSpeaking, examWriting, examMinutes } = await loader.ssrLoadModule(
  "/src/strict-exam-bank.ts",
);
const { audioBank } = await loader.ssrLoadModule("/src/assessment-bank.ts");
const { defaultProfile, emptyProgress, readBackup } = await loader.ssrLoadModule("/src/storage.ts");
const { getKnowledge } = await loader.ssrLoadModule("/src/knowledge-data.ts");
const { writingSubmission } = await loader.ssrLoadModule("/src/writing-task.ts");
const { isWritingSubmission, writingCriteria } = await loader.ssrLoadModule(
  "/src/writing-feedback.ts",
);

test("General timed form has the verified Core, Reading and productive task structures", () => {
  const { grammar, reading } = examObjectiveGroups;
  assert.equal(
    Object.values(examMinutes).reduce((total, minutes) => total + minutes, 0),
    162,
  );
  assert.deepEqual(
    grammar.slice(0, 25).map((group) => group.questions.length),
    Array(25).fill(1),
  );
  assert.equal(grammar.length, 30);
  assert.ok(
    grammar
      .slice(25)
      .every(
        (group) =>
          group.type === "match" &&
          group.questions.length === 5 &&
          group.questions.every((question) => question.choices.length === 10),
      ),
  );
  assert.deepEqual(
    reading.map((group) => group.questions.length),
    [5, 5, 5, 7, 7],
  );
  assert.deepEqual(
    reading.slice(1, 3).map((group) => group.type),
    ["order", "order"],
  );
  assert.equal(reading[4].questions[0].choices.length, 8);
  assert.deepEqual(
    examWriting.map((part) => part.fields.length),
    [5, 1, 3, 2],
  );
  assert.deepEqual(
    examSpeaking.map(({ prep, seconds }) => [prep, seconds]),
    [[0, 30], [0, 30], [0, 30], ...Array(6).fill([0, 45]), [60, 120]],
  );
  assert.ok(examSpeaking.slice(0, 9).every(({ task }) => task.prompt.split("\n").length === 1));
  const items = Object.values(examObjectiveGroups).flatMap((groups) =>
    groups.flatMap((group) => group.questions),
  );
  assert.equal(new Set(items.map((question) => question.meta.id)).size, items.length);
  assert.ok(
    items.every(
      ({ choices, correct, meta }) =>
        new Set(choices).size === choices.length &&
        choices[correct] &&
        getKnowledge(meta.linkedTheoryId),
    ),
  );
  for (const entry of Object.values(examObjectiveGroups)
    .flat()
    .filter(({ type }) => type === "match" || type === "order")) {
    assert.equal(
      new Set(entry.questions.map(({ correct }) => correct)).size,
      entry.questions.length,
    );
  }
});

test("Listening has seventeen tasks and twenty unique, decodable MP3 headers with answer transcripts", async () => {
  const groups = examObjectiveGroups.listening;
  assert.equal(groups.length, 17);
  assert.deepEqual(
    groups.slice(13).map((group) => group.questions.length),
    [4, 4, 2, 2],
  );
  const recordings = new Set(
    groups.flatMap((group) => group.questions.map((question) => question.audioId)),
  );
  assert.equal(recordings.size, 20);
  for (const id of recordings) {
    assert.ok(audioBank[id].transcript.trim());
    const file = await readFile(new URL(`../public/audio/${id}.mp3`, import.meta.url));
    assert.ok(
      file.length > 10_000 && (file.subarray(0, 3).toString() === "ID3" || file[0] === 0xff),
    );
  }
});

test("exam backup keeps unanswered selections, known audio and partly filled Writing for feedback", async () => {
  const writing = writingSubmission(examWriting[3], "B2", "", [
    "I would like to ask about the new venue.",
    "",
  ]);
  assert.ok(isWritingSubmission(writing));
  assert.equal(writing.part, 4);
  assert.equal(writing.parts[1].answer, "");
  const base = {
    examForm: "general-01",
    level: "B2",
    title: "Thi tính giờ",
    date: "2026-12-09T05:00:00.000Z",
    seconds: 20,
  };
  const revised = {
    ...writing,
    parts: writing.parts.map((part, index) =>
      index === 0 ? { ...part, answer: "Could we choose a more accessible venue?" } : part,
    ),
  };
  const feedback = {
    version: 1,
    criteria: Object.fromEntries(
      writingCriteria.map(([id]) => [id, { score: 3, feedback: "Ý chính rõ." }]),
    ),
    notes: ["Đề xuất cụ thể.", "Còn ô trống."],
    priority: "Bổ sung email trang trọng.",
    corrections: [],
  };
  const attempts = [
    {
      ...base,
      id: "timed-listening",
      type: "listening",
      score: 0,
      total: 1,
      answers: [{ question: examObjectiveGroups.listening[0].questions[0], selected: -1 }],
    },
    {
      ...base,
      id: "timed-writing",
      type: "writing",
      writingSubmission: writing,
      writingRevision: { submission: revised, feedback },
    },
  ];
  const fixture = new File(
    [
      JSON.stringify({
        version: 1,
        profile: defaultProfile,
        progress: { ...emptyProgress, attempts },
      }),
    ],
    "exam-backup.json",
  );
  const { progress } = await readBackup(fixture);
  assert.equal(progress.attempts[0].answers[0].selected, -1);
  assert.equal(progress.attempts[0].examForm, "general-01");
  assert.equal(progress.attempts[1].writingSubmission.parts[1].answer, "");
  assert.equal(
    progress.attempts[1].writingRevision.submission.parts[0].answer,
    revised.parts[0].answer,
  );
});
