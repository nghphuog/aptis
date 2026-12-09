import { writingBank } from "./assessment-bank";
import type { Level, OpenTask } from "./content";
import { mockWriting } from "./exam-bank";
import { availableTasks } from "./practice-bank";
import type { Attempt } from "./storage";
import type { WritingSubmission } from "./writing-feedback";

export function writingSubmission(
  task: OpenTask,
  level: Level,
  text: string,
  responses?: readonly string[],
): WritingSubmission {
  if (task.fields && !responses) {
    const lines = text.split("\n");
    const starts = task.fields.map((field) => lines.indexOf(field.prompt));
    if (
      starts[0] === 0 &&
      starts.every((start, i) => start >= 0 && (i === 0 || start > starts[i - 1]))
    ) {
      responses = starts.map((start, i) => lines.slice(start + 1, starts[i + 1]).join("\n"));
    }
  }
  const limits = task.limit.match(/^(\d+)\s*[–-]\s*(\d+)\s*từ$/);
  return {
    prompt:
      task.fields && !responses
        ? [task.prompt, ...task.fields.map((field) => field.prompt)].join("\n")
        : task.prompt,
    limit: task.limit,
    part: Number(task.title.match(/^Part ([1-4])\b/i)?.[1]) || undefined,
    level: task.meta?.level ?? level,
    parts:
      task.fields && responses
        ? task.fields.map((field, i) => ({ ...field, answer: responses[i]?.trim() ?? "" }))
        : [
            {
              prompt: task.title,
              answer: text.trim(),
              ...(limits ? { min: Number(limits[1]), max: Number(limits[2]) } : {}),
            },
          ],
  };
}

export function savedWritingSubmission(attempt: Attempt) {
  if (attempt.writingSubmission) return attempt.writingSubmission;
  if (attempt.diagnostic) {
    const written = attempt.diagnostic.productive.find(
      (part) => part.skill === "writing" && part.evidence === "written",
    );
    if (written?.text?.trim() && written.task === writingBank[written.level].title) {
      return writingSubmission(writingBank[written.level], written.level, written.text);
    }
  }
  if (attempt.type !== "writing" || !attempt.text?.trim()) return;
  const tasks = attempt.mock ? mockWriting : availableTasks("writing", attempt.level, new Set());
  const task = tasks.find((entry) => entry.title === attempt.title);
  if (task) return writingSubmission(task, attempt.level, attempt.text);
}
