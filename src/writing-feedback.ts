import { asRecord } from "./speaking-feedback.js";

export const writingCriteria = [
  ["task", "Đáp ứng đề"],
  ["register", "Giọng điệu"],
  ["grammar", "Ngữ pháp"],
  ["vocabulary", "Từ vựng"],
  ["cohesion", "Mạch lạc"],
  ["mechanics", "Chính tả và dấu câu"],
] as const;

type WritingCriterion = (typeof writingCriteria)[number][0];

export type WritingPart = { prompt: string; answer: string; min?: number; max?: number };
export type WritingSubmission = {
  prompt: string;
  level: "B1" | "B2" | "C1";
  limit: string;
  part?: number;
  parts: WritingPart[];
};

export type WritingFeedback = {
  version: 1;
  criteria: Record<WritingCriterion, { score: number | null; feedback: string }>;
  notes: string[];
  priority: string;
  corrections: Array<{ part: number; original: string; better: string; why: string }>;
};

export type WritingRevision = { submission: WritingSubmission; feedback: WritingFeedback };

export function isWritingRevision(value: unknown): value is WritingRevision {
  const revision = asRecord(value);
  return Boolean(revision && isWritingSubmission(revision.submission) &&
    isWritingFeedback(revision.feedback) && revision.submission.parts.length === revision.feedback.notes.length);
}

function validText(value: unknown, max: number) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function validCount(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 500;
}

export function writingWords(answer: string) {
  return answer.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

export function isWritingSubmission(value: unknown): value is WritingSubmission {
  const submission = asRecord(value);
  return Boolean(
    submission &&
    validText(submission.prompt, 4000) &&
    validText(submission.limit, 150) &&
    (submission.part === undefined || (typeof submission.part === "number" && [1, 2, 3, 4].includes(submission.part))) &&
    (submission.level === "B1" || submission.level === "B2" || submission.level === "C1") &&
    Array.isArray(submission.parts) &&
    submission.parts.length >= 1 &&
    submission.parts.length <= 5 &&
    submission.parts.every((entry) => {
      const part = asRecord(entry);
      return (
        part &&
        validText(part.prompt, 1000) &&
        typeof part.answer === "string" &&
        part.answer.length <= 6000 &&
        ((part.min === undefined && part.max === undefined) ||
          (validCount(part.min) && validCount(part.max) && Number(part.min) <= Number(part.max)))
      );
    }) &&
    submission.parts.some((part) => writingWords(part.answer) > 0),
  );
}

export function isWritingFeedback(value: unknown): value is WritingFeedback {
  const report = asRecord(value);
  const criteria = asRecord(report?.criteria);
  const notes = report?.notes;
  return Boolean(
    report &&
    report.version === 1 &&
    criteria &&
    writingCriteria.every(([id]) => {
      const item = asRecord(criteria[id]);
      return (
        item &&
        validText(item.feedback, 1000) &&
        (item.score === null ||
          (typeof item.score === "number" &&
            Number.isInteger(item.score) &&
            item.score >= 0 &&
            item.score <= 4))
      );
    }) &&
    asRecord(criteria.task)?.score !== null &&
    Array.isArray(notes) &&
    notes.length >= 1 &&
    notes.length <= 5 &&
    notes.every((note) => validText(note, 850)) &&
    validText(report.priority, 800) &&
    Array.isArray(report.corrections) &&
    report.corrections.length <= 5 &&
    report.corrections.every((entry) => {
      const correction = asRecord(entry);
      return (
        correction &&
        typeof correction.part === "number" &&
        Number.isInteger(correction.part) &&
        correction.part >= 0 &&
        correction.part < notes.length &&
        validText(correction.original, 420) &&
        validText(correction.better, 420) &&
        validText(correction.why, 600)
      );
    }),
  );
}

export function writingTotal(report: WritingFeedback) {
  const scores = writingCriteria.flatMap(([id]) => {
    const { score } = report.criteria[id];
    return score === null ? [] : [score];
  });
  return Math.round((scores.reduce((sum, score) => sum + score, 0) * 25) / scores.length);
}
