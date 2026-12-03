import type { ObjectiveSkill } from "./assessment";
import { objectiveSkills, type Level, type Skill } from "./content";
import { dailyTheory, questionTheory } from "./knowledge-data";
import type { Attempt } from "./storage";

export type Breakdown = {
  name: string;
  correct: number;
  total: number;
  repeated: number;
  theory: string;
};
const pct = (correct: number, total: number) => Math.round((100 * correct) / total);

export function insightFor(attempts: Attempt[], skill: Skill, level: Level) {
  const objective = objectiveSkills.some((id) => id === skill);
  const practice = attempts.filter(
    (item) => item.type === skill && (item.taskMeta?.level ?? item.level) === level,
  );
  const scored = practice.filter((item) => item.total && item.score !== undefined && !item.mock);
  const mock = objective
    ? attempts.filter((item) => item.type === skill && item.mock && item.answers?.length)
    : [];
  const bands = objective
    ? attempts.flatMap((item) => {
        const band = item.diagnostic?.objective.find((section) => section.skill === skill)?.bands[
          level
        ];
        return band ? [{ item, band }] : [];
      })
    : [];
  const diagnostic = bands[0];
  // Compare the same format, level, and sample size.
  const trend = scored.length
    ? scored
        .filter((item) => item.total === scored[0].total)
        .slice(0, 6)
        .reverse()
        .map((item) => ({
          id: item.id,
          date: item.date,
          value: pct(item.score!, item.total!),
          correct: item.score!,
          total: item.total!,
        }))
    : bands
        .filter(({ band }) => band.total === diagnostic?.band.total)
        .slice(0, 6)
        .reverse()
        .map(({ item, band }) => ({
          id: item.id,
          date: item.date,
          value: pct(band.correct, band.total),
          correct: band.correct,
          total: band.total,
        }));
  const types = new Map<string, Breakdown & { wrongAttempts: Set<string> }>();
  const errors = new Map<string, { title: string; theory: string; attempts: Set<string> }>();
  if (objective) {
    const mixed = attempts.filter((item) => item.type === "mixed" && item.level === level);
    for (const item of [...scored, ...mixed, ...mock, ...bands.map(({ item }) => item)]) {
      for (const { question, selected } of item.answers ?? []) {
        if (
          (item.diagnostic || item.mock || item.type === "mixed") &&
          (question.meta?.skill !== skill || question.meta.level !== level)
        )
          continue;
        const theory = questionTheory(question, skill);
        const key = question.meta?.subSkill ?? question.kind ?? "Câu hỏi tổng hợp";
        const row = types.get(key) ?? {
          name: key,
          correct: 0,
          total: 0,
          repeated: 0,
          theory,
          wrongAttempts: new Set<string>(),
        };
        row.total++;
        if (selected === question.correct) row.correct++;
        else {
          row.wrongAttempts.add(item.id);
          const error = errors.get(theory) ?? { title: key, theory, attempts: new Set<string>() };
          error.attempts.add(item.id);
          errors.set(theory, error);
        }
        types.set(key, row);
      }
    }
  }
  const breakdown = [...types.values()]
    .map(({ wrongAttempts, ...row }) => ({ ...row, repeated: wrongAttempts.size }))
    .sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
  const recurring = [...errors.values()]
    .filter((item) => item.attempts.size > 1)
    .sort((a, b) => b.attempts.size - a.attempts.size);
  const submitted = objective
    ? []
    : [
        ...practice.flatMap((item) =>
          skill === "speaking"
            ? item.audio
              ? [item.checklist ?? []]
              : []
            : item.text?.trim()
              ? [item.checklist ?? []]
              : [],
        ),
        ...attempts.flatMap(
          (item) =>
            item.diagnostic?.productive
              .filter(
                (part) =>
                  part.skill === skill &&
                  part.level === level &&
                  (part.evidence === "written" || part.evidence === "recorded"),
              )
              .map((part) => part.checklist) ?? [],
        ),
      ];
  const latestTwo = trend.slice(-2);
  const readiness =
    latestTwo.length < 2 || latestTwo.some((point) => point.total < 6)
      ? "Chưa đủ mẫu so sánh"
      : latestTwo.every((point) => point.value >= 80)
        ? "Ổn định trên hai lượt gần nhất"
        : latestTwo.every((point) => point.value < 80)
          ? "Nên củng cố trước khi tăng độ khó"
          : "Kết quả chưa ổn định";
  return {
    skill,
    level,
    objective,
    trend,
    breakdown,
    recurring,
    submitted,
    readiness,
    trendSource: scored.length
      ? "Luyện Section"
      : diagnostic
        ? `Chẩn đoán · ${diagnostic.band.total} câu/nhóm`
        : undefined,
  };
}

export function makePlan(attempts: Attempt[], level: Level, days: Record<string, string>) {
  const candidates = objectiveSkills.map((skill) => {
    const insight = insightFor(attempts, skill, level);
    const latest = insight.trend[insight.trend.length - 1];
    const weak = insight.breakdown.find((row) => row.correct < row.total);
    return {
      skill: skill as ObjectiveSkill,
      accuracy: latest?.value ?? (weak ? pct(weak.correct, weak.total) : 100),
      hasEvidence: !!latest || insight.breakdown.length > 0,
      focus: weak?.name,
      theory: insight.recurring[0]?.theory ?? weak?.theory,
    };
  });
  const evidenced = candidates
    .filter((item) => item.hasEvidence && item.accuracy < 100)
    .sort((a, b) => a.accuracy - b.accuracy);
  const next = evidenced.length
    ? evidenced.slice(0, 2)
    : candidates.filter((item) => !item.hasEvidence).slice(0, 2);
  const theory = next.find((item) => item.theory)?.theory ?? "core-strategy";
  const related = dailyTheory.findIndex((item, index) => item === theory && !days[index]);
  const incomplete = dailyTheory.findIndex((_, index) => !days[index]);
  return { sections: next, theory, day: related >= 0 ? related : incomplete >= 0 ? incomplete : 0 };
}
