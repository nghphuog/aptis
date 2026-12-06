import { speakingBank } from "./assessment-bank";
import { mockSpeaking } from "./exam-bank";
import type { Level, OpenTask } from "./content";
import { availableTasks } from "./practice-bank";
import type { Attempt } from "./storage";
import type { SpeakingTaskContext } from "./speaking-feedback";

export function speakingTaskContext(task: OpenTask, level: Level): SpeakingTaskContext {
  return {
    prompt: task.prompt,
    level: task.meta?.level ?? level,
    visuals:
      task.images?.map((image, index) => `Image ${index + 1}: ${image.alt}`).join("\n") ??
      (task.title === "Describe the picture"
        ? "A wooden desk with an open book and a green cup by a window overlooking hills."
        : undefined),
  };
}

export function savedSpeakingTask(attempt: Attempt) {
  if (!attempt.audio) return undefined;
  if (attempt.speakingTask) return attempt.speakingTask;
  if (attempt.diagnostic) {
    const spoken = attempt.diagnostic.productive.find(
      (part) => part.skill === "speaking" && part.evidence === "recorded",
    );
    return spoken ? speakingTaskContext(speakingBank[spoken.level], spoken.level) : undefined;
  }
  if (attempt.type !== "speaking") return undefined;
  const tasks = attempt.mock ? mockSpeaking : availableTasks("speaking", attempt.level, new Set());
  const task = tasks.find((item) => item.title === attempt.title);
  return task ? speakingTaskContext(task, attempt.taskMeta?.level ?? attempt.level) : undefined;
}
