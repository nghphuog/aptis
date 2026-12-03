import { ArrowRight, BarChart3, Compass, Download, ListChecks } from "lucide-react";
import { useState } from "react";
import { lessons, levels, skills, type Level, type Skill } from "./content";
import { practiceSignal, rubrics } from "./assessment";
import { getKnowledge } from "./knowledge-data";
import { TheoryLink } from "./Knowledge";
import { insightFor, makePlan } from "./skill-insights";
import type { Progress } from "./storage";
import { IconBox, skillIcons } from "./ui";

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(
    new Date(value),
  );
}

function saveText(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "bloom-bao-cao-ky-nang.txt";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function SkillInsights({
  progress,
  target,
  onPractice,
  onLesson,
}: {
  progress: Progress;
  target: Level;
  onPractice: (skill: Skill, level: Level) => void;
  onLesson: (day: number) => void;
}) {
  const [level, setLevel] = useState(target);
  const [skill, setSkill] = useState<Skill>("reading");
  const current = insightFor(progress.attempts, skill, level);
  const plan = makePlan(progress.attempts, level, progress.days);
  const meta = skills.find((item) => item.id === skill)!;
  const Icon = skillIcons[skill];
  function download() {
    const lines = [
      "BLOOM ENGLISH · BÁO CÁO HỌC TẬP",
      `Mục tiêu đang xem: ${level}`,
      "Điểm luyện tập không phải điểm Aptis hay chứng nhận CEFR.",
      "",
    ];
    for (const item of skills) {
      const snapshot = insightFor(progress.attempts, item.id, level);
      lines.push(item.name);
      if (snapshot.trend.length)
        lines.push(
          `  ${snapshot.trendSource}: ${snapshot.trend.map((point) => `${dateLabel(point.date)} ${point.correct}/${point.total}`).join(" · ")}`,
          `  ${snapshot.readiness}`,
        );
      else
        lines.push(
          snapshot.objective
            ? "  Chưa có điểm để hiển thị."
            : `  ${snapshot.submitted.length} mẫu có tự đánh giá; không chấm tự động.`,
        );
      if (item.id === "reading" || item.id === "listening") {
        const evidence = progress.attempts
          .find((attempt) => attempt.diagnostic && attempt.diagnostic.mode !== "quick")
          ?.diagnostic?.objective.find((section) => section.skill === item.id);
        const signal = evidence && practiceSignal(evidence);
        if (signal)
          lines.push(
            `  Mức ôn tham khảo từ bài đầy đủ: ${signal === "Pre-B1" ? "Củng cố nền tảng trước B1" : signal}.`,
          );
      }
      for (const row of snapshot.breakdown)
        lines.push(`  ${row.name}: ${row.correct}/${row.total}`);
      for (const error of snapshot.recurring)
        lines.push(
          `  Lỗi lặp: ${getKnowledge(error.theory)?.title ?? error.title} (${error.attempts.size} lượt)`,
        );
      lines.push("");
    }
    lines.push(
      "GỢI Ý TIẾP THEO",
      ...plan.sections.map(
        (item) =>
          `- Luyện ${skills.find((part) => part.id === item.skill)?.name}${item.focus ? `: ${item.focus}` : ""}`,
      ),
      `- Đọc: ${getKnowledge(plan.theory)?.title}`,
      `- Bài hằng ngày: ${lessons[plan.day].title}`,
    );
    saveText(lines.join("\n"));
  }
  return (
    <section className="surface progress-panel insight-panel">
      <div className="between panel-top assessment-head">
        <div>
          <span className="eyebrow">
            <BarChart3 size={15} /> XEM CHI TIẾT
          </span>
          <h2>Phân tích luyện tập</h2>
        </div>
        <button className="button button-secondary" onClick={download}>
          <Download size={16} /> Tải bản tóm tắt
        </button>
      </div>
      <div className="between insight-toolbar">
        <div className="chips" aria-label="Kỹ năng">
          {skills.map((item) => (
            <button
              key={item.id}
              aria-pressed={skill === item.id}
              className={skill === item.id ? "chip-active" : ""}
              onClick={() => setSkill(item.id)}
            >
              {item.description}
            </button>
          ))}
        </div>
        <div className="chips" aria-label="Mức câu hỏi">
          {levels.map((item) => (
            <button
              key={item}
              aria-pressed={level === item}
              className={level === item ? "chip-active" : ""}
              onClick={() => setLevel(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="insight-grid">
        <div className="insight-block">
          <div className="assessment-card-title">
            <IconBox tone={meta.tone} small>
              <Icon size={18} />
            </IconBox>
            <div>
              <h3>{meta.name}</h3>
              <p className="metadata">
                {level} ·{" "}
                {current.trendSource ??
                  (current.objective ? "Chưa có lượt cùng dạng" : "Bằng chứng tự đánh giá")}
              </p>
            </div>
          </div>
          {current.objective ? (
            current.trend.length ? (
              <div
                className="weekly-chart insight-chart"
                aria-label={`Xu hướng ${meta.description}`}
              >
                {current.trend.map((point) => (
                  <div className="chart-column" key={point.id}>
                    <strong title={`${point.correct}/${point.total}`}>{point.value}%</strong>
                    <div className="chart-track" aria-hidden="true">
                      <span style={{ height: `${point.value}%` }} />
                    </div>
                    <small>{dateLabel(point.date)}</small>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">
                Luyện tập hoặc làm bài đánh giá để thấy dữ liệu cho nhóm này.
              </p>
            )
          ) : (
            <>
              <p className="metadata">
                {current.submitted.length} {skill === "speaking" ? "bản nói có ghi âm" : "bài viết"}{" "}
                · Không chấm điểm tự động.
              </p>
              {current.submitted.length > 0 && (
                <div className="insight-subs">
                  {rubrics[skill === "writing" ? "writing" : "speaking"].map(([criterion]) => (
                    <div className="between" key={criterion}>
                      <span>{criterion}</span>
                      <strong>
                        {current.submitted.filter((checks) => checks.includes(criterion)).length}/
                        {current.submitted.length}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
              {current.submitted.length > 0 && (
                <p className="metadata">
                  Số lượt tự đánh dấu tiêu chí, không phải tỷ lệ đạt chuẩn.
                </p>
              )}
            </>
          )}
          {current.objective && (
            <p className="metadata">
              <strong>So với mục tiêu {level}:</strong> {current.readiness}. Chỉ phản ánh bài luyện.
            </p>
          )}
        </div>
        <div className="insight-block">
          <div className="assessment-card-title">
            <IconBox tone="sage" small>
              <ListChecks size={18} />
            </IconBox>
            <div>
              <h3>{current.objective ? "Kết quả theo dạng bài" : "Ưu tiên tự kiểm tra"}</h3>
              <p className="metadata">
                {current.objective
                  ? "Từ các câu có dữ liệu cùng nhóm"
                  : "Đối chiếu bài làm với checklist"}
              </p>
            </div>
          </div>
          {current.objective ? (
            <>
              {current.breakdown.length ? (
                <div className="insight-subs">
                  {current.breakdown.slice(0, 6).map((row) => (
                    <div className="between" key={row.name}>
                      <span>{row.name}</span>
                      <strong>
                        {row.correct}/{row.total}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="metadata">Chưa đủ dữ liệu chi tiết.</p>
              )}
              {current.recurring.slice(0, 3).map((item) => (
                <div className="insight-error" key={item.theory}>
                  <span>Lỗi cùng chủ điểm ở {item.attempts.size} lượt</span>
                  <TheoryLink
                    id={item.theory}
                    label={getKnowledge(item.theory)?.title ?? item.title}
                  />
                </div>
              ))}
            </>
          ) : (
            <p className="metadata">
              Nghe hoặc đọc lại bài làm. Các tiêu chí ít được tự đánh dấu có thể là điểm khởi đầu,
              chưa đủ để kết luận điểm yếu hay bậc CEFR.
            </p>
          )}
        </div>
      </div>
      <div className="insight-plan">
        <div className="assessment-card-title">
          <IconBox tone="amber" small>
            <Compass size={18} />
          </IconBox>
          <div>
            <h3>Bước tiếp theo · {level}</h3>
            <p className="metadata">
              Đề xuất dựa trên lượt luyện mẫu, không thay thế nhận xét của giáo viên.
            </p>
          </div>
        </div>
        <div className="insight-plan-actions">
          {plan.sections.map((item) => (
            <button
              className="button button-secondary"
              key={item.skill}
              onClick={() => onPractice(item.skill, level)}
            >
              Luyện {skills.find((part) => part.id === item.skill)?.description}
              {item.focus ? ` · ${item.focus}` : ""} <ArrowRight size={15} />
            </button>
          ))}
          <TheoryLink
            id={plan.theory}
            label={`Đọc: ${getKnowledge(plan.theory)?.title ?? "Chiến thuật Core"}`}
          />
          <button className="text-button" onClick={() => onLesson(plan.day)}>
            Bài hằng ngày: {lessons[plan.day].title} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
