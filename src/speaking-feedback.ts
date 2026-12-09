export const speakingCriteria = [
  ["task", "Đáp ứng đề"],
  ["grammar", "Ngữ pháp"],
  ["vocabulary", "Từ vựng"],
  ["pronunciation", "Phát âm dễ hiểu"],
  ["fluency", "Lưu loát"],
  ["cohesion", "Mạch lạc"],
] as const;

export type SpeakingCriterion = (typeof speakingCriteria)[number][0];
export type SpeakingTaskContext = { prompt: string; visuals?: string; part?: number; question?: number; level: "B1" | "B2" | "C1" };
export type SpeakingItem = {
  score: number | null;
  feedback: string;
  quote: string;
  second: number | null;
  drill: string;
};
export type SpeakingFeedback = {
  version: 1;
  duration: number;
  transcript: string;
  criteria: Record<SpeakingCriterion, SpeakingItem>;
  priority: string;
  corrections: Array<{ heard: string; better: string; why: string }>;
};

export const speakingSampleRate = 16_000;
export const maxSpeakingSeconds = 125;
export const minSpeakingSeconds = 3;

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function text(value: unknown, max: number, allowEmpty = false): value is string {
  return (
    typeof value === "string" && value.length <= max && (allowEmpty || value.trim().length > 0)
  );
}

export function isSpeakingTask(value: unknown): value is SpeakingTaskContext {
  const item = asRecord(value);
  return Boolean(
    item &&
    text(item.prompt, 4000) &&
    (item.level === "B1" || item.level === "B2" || item.level === "C1") &&
    (item.visuals === undefined || text(item.visuals, 2000, true)) &&
    (item.part === undefined || [1, 2, 3, 4].includes(Number(item.part)) && typeof item.part === "number") &&
    (item.question === undefined || [1, 2, 3].includes(Number(item.question)) && typeof item.question === "number"),
  );
}

function isCriterion(value: unknown, duration: number) {
  const item = asRecord(value);
  return Boolean(
    item &&
    (item.score === null ||
      (typeof item.score === "number" &&
        Number.isInteger(item.score) &&
        item.score >= 0 &&
        item.score <= 4)) &&
    text(item.feedback, 1200) &&
    text(item.quote, 420, true) &&
    text(item.drill, 800) &&
    (item.second === null ||
      (typeof item.second === "number" &&
        Number.isFinite(item.second) &&
        item.second >= 0 &&
        item.second <= duration)),
  );
}

export function isSpeakingFeedback(value: unknown): value is SpeakingFeedback {
  const report = asRecord(value);
  const duration = report?.duration;
  const criteria = asRecord(report?.criteria);
  return Boolean(
    report &&
    report.version === 1 &&
    typeof duration === "number" &&
    Number.isFinite(duration) &&
    duration >= minSpeakingSeconds &&
    duration <= maxSpeakingSeconds + 0.01 &&
    text(report.transcript, 9500) &&
    criteria &&
    speakingCriteria.every(([id]) => isCriterion(criteria[id], duration)) &&
    text(report.priority, 1000) &&
    Array.isArray(report.corrections) &&
    report.corrections.length <= 3 &&
    report.corrections.every((entry) => {
      const correction = asRecord(entry);
      return (
        correction &&
        text(correction.heard, 420) &&
        text(correction.better, 420) &&
        text(correction.why, 800)
      );
    }),
  );
}

export function speakingTotal(report: SpeakingFeedback) {
  const scores = speakingCriteria.map(([id]) => report.criteria[id].score);
  return scores.every((score): score is number => score !== null)
    ? Math.round((scores.reduce((sum, score) => sum + score, 0) * 100) / (4 * scores.length))
    : undefined;
}

export function normalizeQuote(value: string) {
  return value
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
