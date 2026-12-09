import { ClipboardCheck, LoaderCircle, Settings2 } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { geminiKeyStatus, OpenGeminiSettings, speakingFeedbackUrl } from "./speaking-client";
import { asRecord } from "./speaking-feedback";
import {
  isWritingFeedback,
  writingCriteria,
  writingTotal,
  writingWords,
  type WritingFeedback,
  type WritingSubmission,
} from "./writing-feedback";

export default function WritingAssessment({
  submission,
  report,
  onReport,
}: {
  submission: WritingSubmission;
  report?: WritingFeedback;
  onReport: (report: WritingFeedback) => void;
}) {
  const openSettings = useContext(OpenGeminiSettings);
  const pending = useRef<AbortController>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  useEffect(() => () => pending.current?.abort(), []);

  async function grade() {
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setProblem("");
    try {
      if (!(await geminiKeyStatus("GET", { signal: controller.signal }))) {
        setProblem("Thêm khóa Gemini API trong Cài đặt để chấm.");
        return;
      }
      const response = await fetch(speakingFeedbackUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writing: submission }),
        signal: controller.signal,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = asRecord(data)?.error;
        throw new Error(
          typeof message === "string" ? message : "Chưa kết nối được dịch vụ chấm Writing.",
        );
      }
      if (!isWritingFeedback(data) || data.notes.length !== submission.parts.length) {
        throw new Error("Gemini trả về báo cáo Writing chưa đầy đủ.");
      }
      if (!controller.signal.aborted) onReport(data);
    } catch (error) {
      if (!controller.signal.aborted) {
        setProblem(error instanceof Error ? error.message : "Chưa chấm được bài Writing.");
      }
    } finally {
      if (pending.current === controller) pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <section className="speaking-assessment" aria-label="Chấm điểm Writing">
      <header className="between">
        <h3>
          <ClipboardCheck size={19} aria-hidden="true" /> Chấm điểm Writing
        </h3>
        <button type="button" className="text-button" disabled={busy} onClick={openSettings}>
          <Settings2 size={15} aria-hidden="true" /> Cài đặt khóa Gemini
        </button>
      </header>
      <p className="metadata">Bloom quy đổi điểm các tiêu chí áp dụng từ thang 0–4 sang /100.</p>
      <div className="speaking-grade-form">
        <p className="metadata">Khi bạn bấm chấm, Bloom gửi đề và bài viết tới Google Gemini.</p>
        <div className="end">
          <button
            type="button"
            className="button button-primary"
            onClick={() => void grade()}
            disabled={busy}
          >
            {busy && <LoaderCircle size={16} aria-hidden="true" />}
            {busy ? "Đang chấm Writing…" : report ? "Chấm lại Writing" : "Chấm Writing bằng Gemini"}
          </button>
        </div>
        {problem && (
          <p role="alert" className="error-text">
            {problem}
          </p>
        )}
      </div>
      {report && (
        <div className="speaking-report">
          <div className="speaking-score-summary">
            <strong className="speaking-score">{writingTotal(report)}/100</strong>
            <span className="metadata">Điểm luyện Bloom</span>
          </div>
          <p className="speaking-priority">
            <strong>Ưu tiên luyện</strong> {report.priority}
          </p>
          <div className="speaking-criteria">
            {writingCriteria.map(([id, label]) => (
              <details className="answer-detail" key={id}>
                <summary>
                  <strong>{label}</strong>
                  <span className="tag">
                    {report.criteria[id].score === null
                      ? "Không tính"
                      : `${report.criteria[id].score}/4`}
                  </span>
                </summary>
                <div className="answer-detail-content">
                  <p>{report.criteria[id].feedback}</p>
                </div>
              </details>
            ))}
          </div>
          {submission.parts.map((part, index) => (
            <details className="transcript" key={index}>
              <summary>
                {submission.parts.length > 1 ? `Phản hồi ${index + 1}` : "Nhận xét bài viết"} ·{" "}
                {writingWords(part.answer)} từ
                {part.min !== undefined &&
                  part.max !== undefined &&
                  ` / gợi ý ${part.min}–${part.max}`}
              </summary>
              <p lang="en">
                <strong>{part.prompt}</strong>
              </p>
              <p>{report.notes[index]}</p>
              {report.corrections.some((item) => item.part === index) && (
                <ul className="speaking-corrections">
                  {report.corrections
                    .filter((item) => item.part === index)
                    .map((item, i) => (
                      <li key={i}>
                        <del lang="en">{item.original}</del>
                        <strong lang="en">{item.better}</strong>
                        <small>{item.why}</small>
                      </li>
                    ))}
                </ul>
              )}
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
