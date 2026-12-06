import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { createServer } from "vite";

const server = await createServer({
  configFile: false,
  appType: "custom",
  server: { middlewareMode: true, ws: false },
});
after(() => server.close());

const { levels, lessons, objectiveSkills, productiveSkills } =
  await server.ssrLoadModule("/src/content.ts");
const { availableQuestions, availableTasks, dailyQuestions, practiceSet } =
  await server.ssrLoadModule("/src/practice-bank.ts");
const { learningHistory, questionKey, taskKey } = await server.ssrLoadModule(
  "/src/learning-history.ts",
);
const { coreMock, listeningMock, mockSpeaking, mockWriting, readingMock } =
  await server.ssrLoadModule("/src/exam-bank.ts");
const { assessmentQuestions } = await server.ssrLoadModule("/src/assessment.ts");
const { audioBank, speakingBank, writingBank } =
  await server.ssrLoadModule("/src/assessment-bank.ts");
const { getKnowledge } = await server.ssrLoadModule("/src/knowledge-data.ts");
const { defaultProfile, emptyProgress, readBackup } = await server.ssrLoadModule("/src/storage.ts");

test("successive fresh sessions consume only the questions actually opened", () => {
  for (const level of levels) {
    const seen = new Set();
    const options = { skill: "mixed", level, seen };
    const count = availableQuestions(options).length;
    const firstSet = practiceSet(availableQuestions(options), "mixed", 12);
    assert.deepEqual(
      new Set(firstSet.map((question) => question.meta.skill)),
      new Set(objectiveSkills),
    );
    seen.add(questionKey(firstSet[0]));
    assert.ok(
      availableQuestions(options).some(
        (question) => questionKey(question) === questionKey(firstSet[1]),
      ),
    );
    while (seen.size < count) {
      const set = practiceSet(availableQuestions(options), "mixed", 12);
      assert.ok(set.length > 0);
      for (const question of set) {
        const key = questionKey(question);
        assert.ok(!seen.has(key));
        seen.add(key);
      }
    }
    assert.deepEqual(availableQuestions(options), []);
    assert.equal(availableQuestions({ ...options, replay: true }).length, count);
  }
});

test("a previous backup excludes its answered questions even without a seen ledger", async () => {
  const [question] = availableQuestions({ skill: "grammar", level: "B2", seen: new Set() });
  const legacyQuestion = { ...question, meta: undefined };
  const attempt = {
    id: "legacy",
    date: "2026-01-08T13:00:00.000Z",
    level: "B2",
    type: "grammar",
    title: "Core",
    seconds: 30,
    score: 1,
    total: 1,
    answers: [{ question: legacyQuestion, selected: legacyQuestion.correct }],
  };
  const exported = {
    version: 1,
    profile: defaultProfile,
    progress: { ...emptyProgress, attempts: [attempt] },
  };
  const { progress } = await readBackup(new File([JSON.stringify(exported)], "old.json"));
  const seen = learningHistory(progress);
  assert.ok(seen.has(questionKey(question)));
  assert.ok(
    !availableQuestions({ skill: "grammar", level: "B2", seen }).some(
      (item) => questionKey(item) === questionKey(question),
    ),
  );

  const [daily] = dailyQuestions(0, "B2", new Set(), false);
  assert.ok(
    !dailyQuestions(0, "B1", new Set([questionKey(daily)]), false).some(
      (item) => questionKey(item) === questionKey(daily),
    ),
  );
  assert.ok(
    dailyQuestions(0, "B1", new Set([questionKey(daily)]), true).some(
      (item) => questionKey(item) === questionKey(daily),
    ),
  );

  const [speaking] = availableTasks("speaking", "B2", new Set());
  assert.ok(
    availableTasks("speaking", "B2", new Set([taskKey(speaking)])).every(
      (task) => taskKey(task) !== taskKey(speaking),
    ),
  );
  assert.equal(availableTasks("speaking", "B2", new Set([taskKey(speaking)]), true).length, 1);
});

test("study, diagnostic, and mock banks use distinct items with valid theory references", () => {
  const practice = levels.flatMap((level) =>
    availableQuestions({ skill: "mixed", level, seen: new Set() }),
  );
  const assessment = objectiveSkills.flatMap((skill) => assessmentQuestions(skill));
  const mock = [...coreMock("B2"), ...readingMock(), ...listeningMock()];
  const items = [
    ...practice,
    ...assessment,
    ...mock,
    ...lessons.flatMap(({ questions }) => questions),
  ];
  assert.equal(new Set(items.map(questionKey)).size, items.length);
  for (const question of [...practice, ...assessment, ...mock]) {
    assert.ok(getKnowledge(question.meta.linkedTheoryId), question.prompt);
    assert.equal(new Set(question.choices).size, question.choices.length, question.prompt);
    assert.ok(
      Number.isInteger(question.correct) &&
        question.correct >= 0 &&
        question.correct < question.choices.length,
      question.prompt,
    );
  }
  for (const level of levels) {
    const core = coreMock(level);
    assert.equal(core.length, 50);
    assert.equal(core.filter(({ meta }) => meta.aptisPart === "Core · Grammar").length, 25);
  }
  const tasks = [
    ...levels.flatMap((level) =>
      productiveSkills.flatMap((skill) => availableTasks(skill, level, new Set())),
    ),
    ...Object.values(writingBank),
    ...Object.values(speakingBank),
    ...mockWriting,
    ...mockSpeaking,
  ];
  assert.equal(new Set(tasks.map(taskKey)).size, tasks.length);
});

test("listening clips in all banks are the updated MP3 renders", async () => {
  for (const id of Object.keys(audioBank)) {
    const data = await readFile(new URL(`../public/audio/${id}.mp3`, import.meta.url));
    assert.ok(data.length > 15_000, id);
    assert.ok(data.includes("Kokoro 82M v1.0"), id);
    assert.ok(
      data.subarray(0, 3).toString("ascii") === "ID3" ||
        (data[0] === 255 && (data[1] & 224) === 224),
      id,
    );
  }
});
