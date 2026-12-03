import {
  lessons,
  objectiveSkills,
  reading,
  speaking,
  writing,
  type Level,
  type OpenTask,
  type Question,
} from "./content";
import type { ObjectiveSkill, ProductiveSkill } from "./assessment";
import { corePractice } from "./practice-core";
import { readingPractice } from "./practice-reading";
import { practiceListening } from "./practice-listening";
import { extraSpeaking, extraWriting } from "./practice-open";
import { hasSeenTask, questionKey, uniqueQuestions } from "./learning-history";
import { questionTheory, tagQuestion, tagTask } from "./knowledge-data";

const questionBanks = {
  grammar: corePractice,
  reading: (level: Level) => [
    ...readingPractice(level),
    ...reading[level].map((question, index) =>
      tagQuestion(question, "reading", level, `reading-${level}-original-${index + 1}`),
    ),
  ],
  listening: (level: Level) =>
    practiceListening.filter((clip) => clip.level === level).flatMap((clip) => clip.questions),
};

function practiceTasks(skill: ProductiveSkill, level: Level): OpenTask[] {
  const base = skill === "writing" ? writing[level] : speaking[level];
  const extra = skill === "writing" ? extraWriting[level] : extraSpeaking[level];
  const label = skill === "writing" ? "Writing" : "Speaking";
  return [
    ...base.map((task, index) =>
      tagTask(task, skill, level, `${skill}-${level}-${index + 1}`, `${label} · Đề mẫu`),
    ),
    ...extra.map((task, index) =>
      tagTask(task, skill, level, `practice-${skill}-${level}-${index + 1}`, `${label} · Đề mẫu`),
    ),
  ];
}

export function availableTasks(
  skill: ProductiveSkill,
  level: Level,
  seen: ReadonlySet<string>,
  replay = false,
) {
  return practiceTasks(skill, level).filter(
    (task) => hasSeenTask(seen, task, skill, level) === replay,
  );
}

export function dailyQuestions(
  day: number,
  level: Level,
  seen: ReadonlySet<string>,
  replay: boolean,
) {
  const lesson = lessons[day];
  return uniqueQuestions(lesson.questions).flatMap((question, index) =>
    replay || !seen.has(questionKey(question))
      ? [tagQuestion(question, "grammar", level, `daily-${day + 1}-${index + 1}`, lesson.subject)]
      : [],
  );
}

export function availableQuestions({
  skill,
  level,
  seen,
  theoryId,
  replay = false,
}: {
  skill: ObjectiveSkill | "mixed";
  level: Level;
  seen: ReadonlySet<string>;
  theoryId?: string;
  replay?: boolean;
}) {
  return uniqueQuestions(
    (skill === "mixed" ? objectiveSkills : [skill]).flatMap((part) => questionBanks[part](level)),
  ).filter(
    (question) =>
      seen.has(questionKey(question)) === replay &&
      (theoryId === undefined || questionTheory(question) === theoryId),
  );
}

function practiceGroups(questions: Question[]) {
  const groups = new Map<string, Question[]>();
  for (const question of questions) {
    const key = question.audioId ?? question.source ?? questionKey(question);
    const group = groups.get(key) ?? [];
    group.push(question);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export function practiceSet(questions: Question[], skill: ObjectiveSkill | "mixed", size: number) {
  if (skill !== "mixed") return practiceGroups(questions).flat().slice(0, size);
  const queues = objectiveSkills.map((section) =>
    practiceGroups(questions.filter((question) => question.meta?.skill === section)),
  );
  const result: Question[] = [];
  while (result.length < size && queues.some((queue) => queue.length > 0)) {
    for (const queue of queues) {
      const group = queue.shift() ?? [];
      result.push(...group.slice(0, size - result.length));
    }
  }
  return result;
}
