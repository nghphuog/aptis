import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { objectiveSkills, skills } from "./content";
import type { Attempt } from "./storage";

export default function ExamReadiness({ attempts }: { attempts: Attempt[] }) {
  const evidence = objectiveSkills.map((skill) => {
    const firstByForm = new Map<string, Attempt>();
    for (const entry of attempts) {
      if (entry.type !== skill || !entry.examForm || !entry.total || entry.score === undefined)
        continue;
      const previous = firstByForm.get(entry.examForm);
      if (!previous || entry.date < previous.date) firstByForm.set(entry.examForm, entry);
    }
    const samples = [...firstByForm.values()].sort((a, b) => b.date.localeCompare(a.date));
    return {
      skill: skills.find((item) => item.id === skill)?.name,
      result: samples[0]
        ? `${samples[0].score}/${samples[0].total} câu đúng`
        : "Chưa có bài tính giờ",
      examples: samples.length ? `${samples.length} đề độc lập` : "–",
    };
  });
  const writing = new Set(
    attempts.flatMap((entry) =>
      entry.writingFeedback ? [entry.writingSubmission?.prompt ?? entry.title] : [],
    ),
  );
  const speaking = new Set(
    attempts.flatMap((entry) =>
      entry.speakingFeedback ? [entry.speakingTask?.prompt ?? entry.title] : [],
    ),
  );
  return (
    <section className="surface exam-evidence" aria-labelledby="exam-evidence-title">
      <h2 id="exam-evidence-title">
        <ChartNoAxesColumnIncreasing size={20} aria-hidden="true" /> Tiến độ hướng tới B2
      </h2>
      <p className="metadata">
        Với bài tính giờ, mỗi mã đề chỉ tính lần làm đầu. Kết quả hiển thị là số câu đúng và số bài
        có nhận xét.
      </p>
      <dl>
        {evidence.map(({ skill, result, examples }) => (
          <div key={skill}>
            <dt>{skill}</dt>
            <dd>
              {result}
              <small>{examples}</small>
            </dd>
          </div>
        ))}
        <div>
          <dt>Writing</dt>
          <dd>{writing.size} đề có nhận xét</dd>
        </div>
        <div>
          <dt>Speaking</dt>
          <dd>{speaking.size} câu hoặc đề có nhận xét</dd>
        </div>
      </dl>
      <p className="metadata">
        Dùng kết quả để chọn bài ôn. Để theo dõi độ ổn định, hãy làm thêm đề độc lập trong điều kiện
        tính giờ.
      </p>
    </section>
  );
}
