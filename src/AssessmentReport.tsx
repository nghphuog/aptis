import { ArrowRight, BarChart3, BookOpen, CircleHelp, ClipboardCheck } from "lucide-react";
import { levels, skills, type Skill } from "./content";
import {
  assessmentSources,
  descriptors,
  practiceSignal,
  rubrics,
  type Diagnostic,
  type ObjectiveResult,
  type ProductiveResult,
} from "./assessment";
import { IconBox, skillIcons } from "./ui";

const displayOrder: Skill[] = ["listening", "reading", "speaking", "writing", "grammar"];
const evidenceLabels = {
  written: "Có bài viết · Tự đánh giá",
  recorded: "Có bản ghi · Tự đánh giá",
  notes: "Chỉ có ghi chú · Chưa có bản nói",
  skipped: "Chưa thực hiện",
};

export function AssessmentSources() {
  return (
    <details className="transcript assessment-method">
      <summary>
        <CircleHelp size={17} /> Phương pháp và tài liệu tham chiếu
      </summary>
      <p>
        Aptis ESOL đánh giá bốn kỹ năng Nghe, Đọc, Nói, Viết và có phần Ngữ pháp & Từ vựng riêng.
        Bài chẩn đoán này lấy cảm hứng từ một số dạng bài General và Advanced; số lượng câu, thời
        lượng, thao tác trả lời và cách chấm không mô phỏng đầy đủ bài thi.
      </p>
      <p>
        B1/B2/C1 là mức mục tiêu dùng khi biên soạn câu hỏi, không phải mức năng lực được xác nhận.
        Các mô tả CEFR bên dưới được diễn giải ngắn gọn cho người học; điểm đúng không được quy đổi
        thành điểm Aptis hay bậc CEFR. Với bài đầy đủ, gợi ý mức ôn dựa trên ít nhất 80% đúng ở nhóm
        đó và mọi nhóm thấp hơn (tối thiểu 6 câu/nhóm). Quy tắc này chưa được hiệu chuẩn. Một số câu
        cũng xuất hiện trong Luyện Section.
      </p>
      <div className="assessment-links">
        <a href={assessmentSources.aptis} target="_blank" rel="noreferrer">
          British Council · Aptis ESOL
        </a>
        <a href={assessmentSources.cefr} target="_blank" rel="noreferrer">
          Hội đồng Châu Âu · Mô tả CEFR
        </a>
      </div>
    </details>
  );
}

function ObjectiveRow({ result }: { result: ObjectiveResult }) {
  const total = Object.values(result.bands).reduce((sum, band) => sum + band.total, 0);
  const correct = Object.values(result.bands).reduce((sum, band) => sum + band.correct, 0);
  const descriptor = result.skill === "grammar" ? undefined : descriptors[result.skill];
  const signal = practiceSignal(result);
  return (
    <>
      <span className="tag">
        {correct}/{total} câu đúng
      </span>
      {descriptor && (
        <p className="assessment-tip">
          {signal ? (
            <>
              <strong>Mức ôn tham khảo:</strong>{" "}
              {signal === "Pre-B1" ? "Củng cố nền tảng trước B1" : signal}. Không phải xếp bậc CEFR.
            </>
          ) : (
            "Mẫu nhanh chưa đủ câu để gợi ý mức ôn. Hãy thử bài đánh giá đầy đủ."
          )}
        </p>
      )}
      <div className="assessment-bands" aria-label="Điểm theo nhóm câu hỏi">
        {levels.map((level) => (
          <div key={level}>
            <span>{level}</span>
            <strong>
              {result.bands[level].correct}/{result.bands[level].total}
            </strong>
            <div className="meter">
              <div
                style={{
                  width: `${(result.bands[level].correct / result.bands[level].total) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="assessment-tip">
        {result.focus ? (
          <>
            <strong>Nên ôn:</strong> {result.focus.kind} · nhóm {result.focus.level}.
          </>
        ) : (
          "Bạn làm đúng toàn bộ mẫu này. Hãy luyện với đề mới để kiểm tra độ ổn định."
        )}
      </p>
      {descriptor && (
        <details className="assessment-descriptors">
          <summary>Mô tả năng lực CEFR tham chiếu</summary>
          <dl>
            {levels.map((level) => (
              <div key={level}>
                <dt>{level}</dt>
                <dd>{descriptor[level]}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </>
  );
}

function ProductiveRow({ result }: { result: ProductiveResult }) {
  const hasSample = result.evidence === "written" || result.evidence === "recorded";
  return (
    <>
      <span className="tag">{evidenceLabels[result.evidence]}</span>
      <div className="assessment-criteria">
        {result.selfLevel && (
          <p>
            <strong>Tự nhận định:</strong> {result.selfLevel} · không chấm tự động.
          </p>
        )}
        <p>
          <strong>Đề {result.level}:</strong> <span lang="en">{result.task}</span>
        </p>
        <p>{descriptors[result.skill][result.level]}</p>
        {hasSample && result.checklist.length > 0 && (
          <p>
            <strong>Đã tự xác nhận:</strong> {result.checklist.join(", ")}.
          </p>
        )}
        <p>
          <strong>Bước tiếp theo:</strong>{" "}
          {hasSample
            ? (rubrics[result.skill].find(([item]) => !result.checklist.includes(item))?.[0] ??
              "Nhờ giáo viên nhận xét trên một đề mới.")
            : result.skill === "writing"
              ? "Viết một bài hoàn chỉnh để đối chiếu với các tiêu chí."
              : "Thu âm một câu trả lời để nghe lại và tự đối chiếu."}
        </p>
      </div>
    </>
  );
}

export default function AssessmentReport({
  report,
  date,
  onStart,
  compact = false,
}: {
  report?: Diagnostic;
  date?: string;
  onStart?: () => void;
  compact?: boolean;
}) {
  const intro = (
    <div className="between panel-top assessment-head">
      <div>
        <span className="eyebrow">
          <BarChart3 size={15} /> CHẨN ĐOÁN THEO KỸ NĂNG
        </span>
        <h2>{date ? "Báo cáo đánh giá gần nhất" : "Báo cáo kỹ năng"}</h2>
        {date && <p className="metadata">{date}</p>}
      </div>
      {onStart && (
        <button className="button button-secondary" onClick={onStart}>
          {report ? "Đánh giá lại" : "Bắt đầu đánh giá"} <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
  return (
    <section className={compact ? "assessment-report" : "assessment-report surface progress-panel"}>
      {intro}
      {!report ? (
        <div className="empty-state">
          <ClipboardCheck size={25} />
          <strong>Chưa có báo cáo theo kỹ năng</strong>
          <p>
            Hoàn thành bài chẩn đoán mới để xem kết quả Nghe, Đọc, Nói, Viết và phần Ngữ pháp & Từ
            vựng riêng.
          </p>
        </div>
      ) : (
        <>
          <p className="assessment-note">
            <BookOpen size={16} /> B1/B2/C1 là nhóm độ khó của câu hỏi, không phải mức bạn đạt được.
            Báo cáo không có điểm tổng hay bậc CEFR chứng nhận.
          </p>
          <div className="assessment-grid">
            {displayOrder.map((skill) => {
              const objective = report.objective.find((item) => item.skill === skill);
              const productive = report.productive.find((item) => item.skill === skill);
              const meta = skills.find((item) => item.id === skill)!;
              const Icon = skillIcons[skill];
              return (
                <article
                  className={`assessment-card ${skill === "grammar" ? "assessment-core" : ""}`}
                  key={skill}
                >
                  <div className="assessment-card-title">
                    <IconBox tone={meta.tone} small>
                      <Icon size={18} />
                    </IconBox>
                    <div>
                      <h3>{meta.name}</h3>
                      <p className="metadata">
                        {skill === "grammar" ? "Phần nền tảng · Báo cáo riêng" : meta.description}
                      </p>
                    </div>
                  </div>
                  {objective && <ObjectiveRow result={objective} />}
                  {productive && <ProductiveRow result={productive} />}
                </article>
              );
            })}
          </div>
        </>
      )}
      <AssessmentSources />
    </section>
  );
}
