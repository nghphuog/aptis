import { availableQuestions, availableTasks } from "./practice-bank";
import type { Level, Skill } from "./content";

export default function SectionCount({
  skill,
  level,
  seen,
}: {
  skill: Skill | "mixed";
  level: Level;
  seen: ReadonlySet<string>;
}) {
  if (skill === "writing" || skill === "speaking") {
    const count = availableTasks(skill, level, seen).length;
    return <span>{count > 0 ? `${count} đề mới` : "Hết đề mới"}</span>;
  }
  const count = availableQuestions({ skill, level, seen }).length;
  return <span>{count > 0 ? `${count} câu chưa gặp` : "Hết câu mới"}</span>;
}
