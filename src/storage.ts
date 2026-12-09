import {
  lessons,
  levels,
  objectiveSkills,
  productiveSkills,
  skills,
  type Level,
  type ItemMeta,
  type Question,
  type Skill,
} from "./content";
import type { Diagnostic } from "./assessment";
import { isSpeakingFeedback, isSpeakingTask, type SpeakingFeedback, type SpeakingTaskContext } from "./speaking-feedback";

import { isWritingFeedback, isWritingSubmission, isWritingRevision, type WritingFeedback, type WritingSubmission, type WritingRevision } from "./writing-feedback";

export type Profile = {
  level: Level;
  placement?: Level | "Pre-B1";
  minutes: 15 | 20 | 30;
  theme: "light" | "night";
  motion: boolean;
  gameMode?: boolean;
  gameSound?: boolean;
};

export type Attempt = {
  id: string;
  type: Skill | "daily" | "placement" | "mixed";
  level: Level;
  title: string;
  date: string;
  seconds: number;
  score?: number;
  total?: number;
  answers?: { question: Question; selected: number }[];
  text?: string;
  checklist?: string[];
  audio?: Blob;
  diagnostic?: Diagnostic;
  mock?: boolean;
  examForm?: string;
  taskMeta?: ItemMeta;
  speakingTask?: SpeakingTaskContext;
  speakingFeedback?: SpeakingFeedback;
  writingSubmission?: WritingSubmission;
  writingFeedback?: WritingFeedback;
  writingRevision?: WritingRevision;
};

export type ReviewItem = { key: string; question: Question; due: string; step: number };
export type Progress = {
  days: Record<string, string>;
  rests: string[];
  attempts: Attempt[];
  review: ReviewItem[];
  breaks: number;
  games: number;
  seen?: string[];
  knowledge?: { bookmarks: string[]; reviewed: string[] };
};

export const defaultProfile: Profile = { level: "B2", minutes: 20, theme: "light", motion: true };
export const emptyProgress: Progress = {
  days: {},
  rests: [],
  attempts: [],
  review: [],
  breaks: 0,
  games: 0,
};
const profileKey = "bloom-english-profile-v1";
let dbPromise: Promise<IDBDatabase> | undefined;

function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open("bloom-english", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("learning");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Thiết bị đang mở một phiên Bloom khác."));
    });
    dbPromise.catch(() => {
      dbPromise = undefined;
    });
  }
  return dbPromise;
}

export function loadProfile(): Profile {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(profileKey) ?? "null");
    return isProfile(value) ? value : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

export function hasSavedProfile() {
  try {
    return isProfile(JSON.parse(localStorage.getItem(profileKey) ?? "null"));
  } catch {
    return false;
  }
}

export function hasLearningHistory(progress: Progress) {
  return (
    progress.attempts.length > 0 ||
    progress.rests.length > 0 ||
    progress.review.length > 0 ||
    (progress.seen?.length ?? 0) > 0 ||
    Object.keys(progress.days).length > 0 ||
    progress.breaks > 0 ||
    progress.games > 0 ||
    (progress.knowledge?.bookmarks.length ?? 0) > 0 ||
    (progress.knowledge?.reviewed.length ?? 0) > 0
  );
}

export function saveProfile(profile: Profile) {
  localStorage.setItem(profileKey, JSON.stringify(profile));
}

export async function loadProgress(): Promise<Progress> {
  const database = await db();
  return new Promise((resolve, reject) => {
    const request = database
      .transaction("learning", "readonly")
      .objectStore("learning")
      .get("progress");
    request.onsuccess = () => resolve(request.result ?? emptyProgress);
    request.onerror = () => reject(request.error);
  });
}

export async function saveProgress(progress: Progress, replace = false) {
  const database = await db();
  await new Promise<void>((resolve, reject) => {
    const tx = database.transaction("learning", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = tx.onerror = () => reject(tx.error);
    const store = tx.objectStore("learning");
    if (replace) {
      store.put(progress, "progress");
    } else {
      const request = store.get("progress");
      request.onsuccess = () => {
        const previous = request.result as Progress | undefined;
        const seen = [...new Set([...(previous?.seen ?? []), ...(progress.seen ?? [])])];
        store.put({ ...progress, seen }, "progress");
      };
    }
  });
}

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function studySecondsOn(attempts: Attempt[], date = new Date()) {
  const localDay = dayKey(date);
  return attempts.reduce(
    (seconds, attempt) =>
      dayKey(new Date(attempt.date)) === localDay ? seconds + attempt.seconds : seconds,
    0,
  );
}

export function offsetDay(days: number, start = new Date()) {
  const date = new Date(start);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

export function streak(progress: Progress) {
  const studied = new Set(progress.attempts.map((a) => dayKey(new Date(a.date))));
  for (const date of Object.values(progress.days)) studied.add(date);
  const rest = new Set(progress.rests);
  let count = 0;
  for (
    let i = studied.has(dayKey()) || rest.has(dayKey()) ? 0 : -1;
    i >= -(studied.size + rest.size + 1);
    i--
  ) {
    const date = offsetDay(i);
    if (studied.has(date)) count++;
    else if (!rest.has(date)) break;
  }
  return count;
}

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

const validDate = (value: unknown): value is string =>
  typeof value === "string" && !Number.isNaN(Date.parse(value));
const validDay = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(value) &&
  validDate(value) &&
  new Date(value).toISOString().slice(0, 10) === value;
const nonNegative = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");
const validLevel = (value: unknown): value is Level => levels.some((level) => level === value);

function isProfile(value: unknown): value is Profile {
  return (
    record(value) &&
    validLevel(value.level) &&
    (value.placement === undefined ||
      value.placement === "Pre-B1" ||
      validLevel(value.placement)) &&
    (value.minutes === 15 || value.minutes === 20 || value.minutes === 30) &&
    (value.theme === "light" || value.theme === "night") &&
    typeof value.motion === "boolean" &&
    (value.gameMode === undefined || typeof value.gameMode === "boolean") &&
    (value.gameSound === undefined || typeof value.gameSound === "boolean")
  );
}

function isItemMeta(value: unknown): value is ItemMeta {
  return (
    record(value) &&
    validLevel(value.level) &&
    skills.some((skill) => skill.id === value.skill) &&
    ["id", "aptisPart", "topicTag", "subSkill", "commonTrap", "linkedTheoryId"].every(
      (key) => typeof value[key] === "string",
    ) &&
    nonNegative(value.difficultyWeight) &&
    value.difficultyWeight >= 1 &&
    value.difficultyWeight <= 3
  );
}

function isQuestion(value: unknown): value is Question {
  return (
    record(value) &&
    typeof value.prompt === "string" &&
    typeof value.explanation === "string" &&
    strings(value.choices) &&
    nonNegative(value.correct) &&
    value.correct < value.choices.length &&
    (value.kind === undefined || typeof value.kind === "string") &&
    (value.source === undefined || typeof value.source === "string") &&
    (value.order === undefined ||
      (strings(value.order) && value.order.length === 3 && new Set(value.order).size === 3)) &&
    (value.meta === undefined || isItemMeta(value.meta)) &&
    (value.audioId === undefined ||
      (typeof value.audioId === "string" &&
        /^(?:B[12]|C1|(?:b[12]|c1)-[a-z0-9-]{1,40}|exam[0-9]{2}-listening-[0-9]{2})$/.test(value.audioId)))
  );
}

function isDiagnostic(value: unknown): value is Diagnostic {
  if (
    !record(value) ||
    value.version !== 1 ||
    (value.mode !== undefined && value.mode !== "quick" && value.mode !== "full") ||
    !Array.isArray(value.objective) ||
    !Array.isArray(value.productive)
  )
    return false;
  const { objective, productive } = value;
  const expectedTotal = value.mode === "quick" ? 3 : 6;
  return (
    objective.length === objectiveSkills.length &&
    objectiveSkills.every((skill) => {
      const part = objective.find((item) => record(item) && item.skill === skill);
      if (!record(part) || !record(part.bands)) return false;
      const { bands, focus } = part;
      return (
        Object.keys(bands).length === levels.length &&
        levels.every((level) => {
          const band = bands[level];
          return (
            record(band) &&
            nonNegative(band.correct) &&
            band.total === expectedTotal &&
            band.correct <= expectedTotal
          );
        }) &&
        (focus === undefined ||
          (record(focus) && validLevel(focus.level) && typeof focus.kind === "string"))
      );
    }) &&
    productive.length === productiveSkills.length &&
    productiveSkills.every((skill) => {
      const part = productive.find((item) => record(item) && item.skill === skill);
      return (
        record(part) &&
        validLevel(part.level) &&
        typeof part.task === "string" &&
        strings(part.checklist) &&
        (part.text === undefined || typeof part.text === "string") &&
        (part.selfLevel === undefined || validLevel(part.selfLevel)) &&
        (part.evidence === "skipped" ||
          (skill === "writing"
            ? part.evidence === "written"
            : part.evidence === "recorded" || part.evidence === "notes"))
      );
    })
  );
}

type ArchivedAttempt = Omit<Attempt, "audio"> & { audio?: string };

function isArchivedAttempt(value: unknown): value is ArchivedAttempt {
  return (
    record(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    (value.type === "daily" ||
      value.type === "placement" ||
      value.type === "mixed" ||
      skills.some((skill) => skill.id === value.type)) &&
    validLevel(value.level) &&
    validDate(value.date) &&
    nonNegative(value.seconds) &&
    ((value.score === undefined && value.total === undefined) ||
      (nonNegative(value.score) &&
        nonNegative(value.total) &&
        value.total > 0 &&
        value.score <= value.total)) &&
    (value.text === undefined || typeof value.text === "string") &&
    (value.checklist === undefined || strings(value.checklist)) &&
    (value.mock === undefined || typeof value.mock === "boolean") &&
    (value.examForm === undefined || (typeof value.examForm === "string" && value.examForm.length <= 100)) &&
    (value.speakingTask === undefined ||
      ((value.type === "speaking" || value.type === "placement") && isSpeakingTask(value.speakingTask))) &&
    (value.speakingFeedback === undefined ||
      ((value.type === "speaking" || value.type === "placement") && isSpeakingFeedback(value.speakingFeedback))) &&
    (value.writingSubmission === undefined ||
      ((value.type === "writing" || value.type === "placement") && isWritingSubmission(value.writingSubmission))) &&
    (value.writingFeedback === undefined ||
      ((value.type === "writing" || value.type === "placement") && isWritingFeedback(value.writingFeedback))) &&
    (value.writingRevision === undefined ||
      ((value.type === "writing" || value.type === "placement") && isWritingRevision(value.writingRevision))) &&
    (value.taskMeta === undefined ||
      (isItemMeta(value.taskMeta) && value.taskMeta.skill === value.type)) &&
    (value.diagnostic === undefined ||
      (value.type === "placement" && isDiagnostic(value.diagnostic))) &&
    (value.audio === undefined ||
      (typeof value.audio === "string" &&
        /^data:audio\/[\w.+-]+(?:;codecs=[\w.-]+)?;base64,/.test(value.audio))) &&
    (value.answers === undefined ||
      (Array.isArray(value.answers) &&
        value.answers.every(
          (answer) =>
            record(answer) &&
            isQuestion(answer.question) &&
            (answer.selected === -1 || (nonNegative(answer.selected) &&
              Number.isInteger(answer.selected) && answer.selected < answer.question.choices.length)),
        )))
  );
}

function encodeAudio(audio: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(audio);
  });
}

function decodeAudio(audio: string) {
  const [header, payload] = audio.split(",");
  const mime = header.slice(5, -7);
  const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
  return new Blob([bytes], { type: mime });
}

export async function exportBackup(profile: Profile, progress: Progress) {
  const attempts = await Promise.all(
    progress.attempts.map(async ({ audio, ...attempt }) => ({
      ...attempt,
      audio: audio ? await encodeAudio(audio) : undefined,
    })),
  );
  const file = new Blob(
    [JSON.stringify({ version: 1, profile, progress: { ...progress, attempts } })],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `bloom-english-${dayKey()}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readBackup(file: File): Promise<{ profile: Profile; progress: Progress }> {
  const data: unknown = JSON.parse(await file.text());
  if (!record(data) || data.version !== 1 || !isProfile(data.profile) || !record(data.progress))
    throw new Error("Tệp không đúng định dạng.");
  const { days, rests, attempts, review, breaks, games, knowledge, seen } = data.progress;
  let knowledgeState: Progress["knowledge"];
  if (knowledge !== undefined) {
    if (!record(knowledge) || !strings(knowledge.bookmarks) || !strings(knowledge.reviewed))
      throw new Error("Dữ liệu Kiến thức trong tệp không hợp lệ.");
    knowledgeState = {
      bookmarks: [...new Set(knowledge.bookmarks)],
      reviewed: [...new Set(knowledge.reviewed)],
    };
  }
  if (
    !record(days) ||
    !Object.entries(days).every(
      ([key, date]) => /^(0|[1-9]\d*)$/.test(key) && Number(key) < lessons.length && validDay(date),
    ) ||
    !Array.isArray(rests) ||
    !rests.every(validDay) ||
    !Array.isArray(attempts) ||
    !attempts.every(isArchivedAttempt) ||
    !Array.isArray(review) ||
    !review.every(
      (item) =>
        record(item) &&
        typeof item.key === "string" &&
        validDay(item.due) &&
        nonNegative(item.step) &&
        isQuestion(item.question),
    ) ||
    !nonNegative(breaks) ||
    !nonNegative(games) ||
    (seen !== undefined && !strings(seen))
  )
    throw new Error("Tiến độ trong tệp không hợp lệ.");
  return {
    profile: data.profile,
    progress: {
      days: days as Record<string, string>,
      rests,
      review,
      breaks,
      games,
      ...(seen ? { seen: [...new Set(seen)] } : {}),
      ...(knowledgeState ? { knowledge: knowledgeState } : {}),
      attempts: attempts.map(({ audio, ...attempt }) => ({
        ...attempt,
        audio: audio ? decodeAudio(audio) : undefined,
      })),
    },
  };
}
