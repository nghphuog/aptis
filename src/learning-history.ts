import type { Level, OpenTask, Question } from "./content";
import type { Progress } from "./storage";

function normalize(value = "") {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function questionKey(question: Question) {
  return JSON.stringify([
    "question",
    normalize(question.prompt),
    normalize(question.source),
    normalize(question.audioId),
    question.order?.map(normalize).sort() ?? [],
  ]);
}

export function taskKey(task: OpenTask) {
  return JSON.stringify([
    "task",
    normalize(task.prompt),
    task.fields?.map(({ prompt }) => normalize(prompt)) ?? [],
  ]);
}

function taskTitleKey(skill: "writing" | "speaking", level: Level, title: string) {
  return JSON.stringify(["old-task", skill, level, normalize(title)]);
}

export function hasSeenTask(
  seen: ReadonlySet<string>,
  task: OpenTask,
  skill: "writing" | "speaking",
  level: Level,
) {
  return seen.has(taskKey(task)) || seen.has(taskTitleKey(skill, level, task.title));
}

export function learningHistory(progress: Progress) {
  const seen = new Set(progress.seen);
  for (const { question } of progress.review) seen.add(questionKey(question));
  for (const attempt of progress.attempts) {
    for (const { question } of attempt.answers ?? []) seen.add(questionKey(question));
    if (attempt.type === "writing" || attempt.type === "speaking") {
      seen.add(taskTitleKey(attempt.type, attempt.taskMeta?.level ?? attempt.level, attempt.title));
    }
    for (const part of attempt.diagnostic?.productive ?? []) {
      if (part.evidence !== "skipped") seen.add(taskTitleKey(part.skill, part.level, part.task));
    }
  }
  return seen;
}

export function uniqueQuestions(questions: Question[]) {
  return [...new Map(questions.map((question) => [questionKey(question), question])).values()];
}
