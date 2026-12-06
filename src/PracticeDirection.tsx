import { ChevronRight, Compass } from "lucide-react";
import { makePlan } from "./skill-insights";
import { skills, type Level } from "./content";
import { availableQuestions } from "./practice-bank";
import type { Progress } from "./storage";
import { IconBox } from "./ui";

export default function PracticeDirection({
  level,
  progress,
  seen,
  onTopic,
}: {
  level: Level;
  progress: Progress;
  seen: ReadonlySet<string>;
  onTopic: (id: string) => void;
}) {
  if (!progress.attempts.length) return null;
  const focus = makePlan(progress.attempts, level, progress.days).sections.find(
    (item) =>
      item.focus &&
      item.theory &&
      item.hasEvidence &&
      availableQuestions({ skill: item.skill, level, seen, theoryId: item.theory }).length > 0,
  );
  if (!focus?.theory) return null;
  const skill = skills.find(({ id }) => id === focus.skill);
  const theory = focus.theory;
  return (
    <button type="button" className="today-shortcut" onClick={() => onTopic(theory)}>
      <IconBox tone="amber">
        <Compass size={19} />
      </IconBox>
      <span>
        <strong>Gợi ý luyện · {focus.skill === "grammar" ? "Core" : skill?.name}</strong>
        <small>{focus.focus}</small>
      </span>
      <ChevronRight size={17} aria-hidden="true" />
    </button>
  );
}
