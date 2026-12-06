import { ArrowUpRight } from "lucide-react";
import { lazy, Suspense } from "react";
import { skills, type Level, type Skill } from "./content";
import { IconBox, skillIcons } from "./ui";

const SectionCount = lazy(() => import("./SectionCount"));

export default function SectionCards({
  level,
  seen,
  onChoose,
}: {
  level: Level;
  seen: ReadonlySet<string>;
  onChoose: (skill: Skill) => void;
}) {
  return (
    <div className="section-card-grid">
      {skills.map((skill) => {
        const Icon = skillIcons[skill.id];
        return (
          <button
            className="skill-card surface"
            data-skill={skill.id}
            key={skill.id}
            type="button"
            onClick={() => onChoose(skill.id)}
          >
            <div className="skill-card-top">
              <IconBox tone={skill.tone}>
                <Icon size={20} strokeWidth={1.8} />
              </IconBox>
              <ArrowUpRight className="skill-arrow" size={16} aria-hidden="true" />
            </div>
            <div className="skill-copy">
              <strong lang="en">{skill.id === "grammar" ? "Core" : skill.name}</strong>
              <span>{skill.description}</span>
            </div>
            <div className="skill-card-foot">
              <Suspense fallback={null}>
                <SectionCount skill={skill.id} level={level} seen={seen} />
              </Suspense>
            </div>
          </button>
        );
      })}
    </div>
  );
}
