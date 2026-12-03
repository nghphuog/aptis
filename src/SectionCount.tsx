import { practiceQuestions, practiceTasks } from "./assessment-bank";
import type { Level, Skill } from "./content";

export default function SectionCount({ skill, level }: { skill: Skill; level: Level }) {
  return skill === "writing" || skill === "speaking" ? (
    <span>{practiceTasks(skill, level).length} đề mẫu</span>
  ) : (
    <span>{practiceQuestions(skill, level).length} câu hỏi</span>
  );
}
