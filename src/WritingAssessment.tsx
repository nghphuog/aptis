import { ClipboardCheck, LoaderCircle, Settings2 } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { geminiKeyStatus, OpenGeminiSettings, speakingFeedbackUrl } from "./speaking-client";
import { asRecord } from "./speaking-feedback";
import {
  isWritingFeedback,
  isWritingSubmission,
  writingCriteria,
  writingTotal,
  writingWords,
  type WritingFeedback,
  type WritingRevision,
  type WritingSubmission,
} from "./writing-feedback";

export default function WritingAssessment({
  submission,
  report,
  onReport,
  revision,
  onRevision,
}: {
  submission: WritingSubmission;
  report?: WritingFeedback;
  onReport: (report: WritingFeedback) => void;
  revision?: WritingRevision;
  onRevision?: (value: WritingRevision) => void;
}) {
  const openSettings = useContext(OpenGeminiSettings);
  const pending = useRef<AbortController>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [draft, setDraft] = useState<WritingSubmission>();
  const [showRevision, setShowRevision] = useState(false);
  const shown = showRevision && revision ? revision : { feedback: report, submission };
  const activeReport = shown.feedback;
  const activeSubmission = shown.submission;
  useEffect(() => () => pending.current?.abort(), []);

  async function grade(writing = submission, save: (value: WritingFeedback) => void = onReport) {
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
        body: JSON.stringify({ writing }),
        signal: controller.signal,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message = asRecord(data)?.error;
        throw new Error(
          typeof message === "string" ? message : "Chưa kết nối được dịch vụ chấm Writing.",
        );
      }
      if (!isWritingFeedback(data) || data.notes.length !== writing.parts.length) {
        throw new Error("Gemini trả về báo cáo Writing chưa đầy đủ.");
      }
      if (!controller.signal.aborted) save(data);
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
        {problem && !draft && (
          <p role="alert" className="error-text">
            {problem}
          </p>
        )}
      </div>
      {report && onRevision && (
        <div className="writing-versions">
          {revision && (
            <div className="chips" aria-label="Phiên bản Writing">
              <button
                type="button"
                aria-pressed={!showRevision}
                className={!showRevision ? "chip-active" : ""}
                onClick={() => setShowRevision(false)}
              >
                Bản đầu · {writingTotal(report)}/100
              </button>
              <button
                type="button"
                aria-pressed={showRevision}
                className={showRevision ? "chip-active" : ""}
                onClick={() => setShowRevision(true)}
              >
                Bản sửa · {writingTotal(revision.feedback)}/100
              </button>
            </div>
          )}
          {!draft && (
            <button
              type="button"
              className="button button-secondary"
              disabled={busy}
              onClick={() => setDraft(revision?.submission ?? submission)}
            >
              Viết lại bài
            </button>
          )}
          {draft && (
            <div className="writing-fields">
              {draft.parts.map(({ prompt, answer }, index) => (
                <label key={index}>
                  <span className="field-label" lang="en">
                    {prompt}
                  </span>
                  <textarea
                    rows={4}
                    value={answer}
                    maxLength={6000}
                    readOnly={busy}
                    onChange={(event) => {
                      const changed = event.currentTarget.value;
                      setDraft({
                        ...draft,
                        parts: draft.parts.map((part, i) =>
                          i === index ? { ...part, answer: changed } : part,
                        ),
                      });
                    }}
                  />
                </label>
              ))}
              <div className="between exam-nav-actions">
                <button
                  type="button"
                  className="button button-quiet"
                  disabled={busy}
                  onClick={() => setDraft(undefined)}
                >
                  Đóng bản nháp
                </button>
                <button
                  type="button"
                  className="button button-primary"
                  disabled={
                    busy ||
                    !isWritingSubmission(draft) ||
                    draft.parts.every(
                      (part, i) =>
                        part.answer.trim() ===
                        (revision?.submission ?? submission).parts[i]?.answer.trim(),
                    )
                  }
                  onClick={() =>
                    void grade(draft, (feedback) => {
                      onRevision({ submission: draft, feedback });
                      setShowRevision(true);
                      setDraft(undefined);
                    })
                  }
                >
                  Chấm và lưu bản sửa
                </button>
              </div>
              {problem && (
                <p className="error-text" role="alert">
                  {problem}
                </p>
              )}
            </div>
          )}
          {revision && (
            <details className="transcript">
              <summary>Đối chiếu câu trả lời</summary>
              {submission.parts.map((original, i) => (
                <div key={i} className="writing-compare">
                  <div>
                    <strong>Bản đầu</strong>
                    <p className="attempt-text" lang="en">
                      {original.answer || "—"}
                    </p>
                  </div>
                  <div>
                    <strong>Bản sửa</strong>
                    <p className="attempt-text" lang="en">
                      {revision.submission.parts[i]?.answer || "—"}
                    </p>
                  </div>
                </div>
              ))}
            </details>
          )}
        </div>
      )}
      {activeReport && (
        <div className="speaking-report">
          <div className="speaking-score-summary">
            <strong className="speaking-score">{writingTotal(activeReport)}/100</strong>
            <span className="metadata">
              Điểm luyện Bloom{activeSubmission.part ? ` · Part ${activeSubmission.part}` : ""}
            </span>
          </div>
          <p className="speaking-priority">
            <strong>Ưu tiên luyện</strong> {activeReport.priority}
          </p>
          <div className="speaking-criteria">
            {writingCriteria.map(([id, label]) => (
              <details className="answer-detail" key={id}>
                <summary>
                  <strong>{label}</strong>
                  <span className="tag">
                    {activeReport.criteria[id].score === null
                      ? "Không tính"
                      : `${activeReport.criteria[id].score}/4`}
                  </span>
                </summary>
                <div className="answer-detail-content">
                  <p>{activeReport.criteria[id].feedback}</p>
                </div>
              </details>
            ))}
          </div>
          {activeSubmission.parts.map((part, index) => (
            <details className="transcript" key={index}>
              <summary>
                {activeSubmission.parts.length > 1 ? `Phản hồi ${index + 1}` : "Nhận xét bài viết"}{" "}
                · {writingWords(part.answer)} từ
                {part.min !== undefined &&
                  part.max !== undefined &&
                  ` / gợi ý ${part.min}–${part.max}`}
              </summary>
              <p lang="en">
                <strong>{part.prompt}</strong>
              </p>
              <p>{activeReport.notes[index]}</p>
              {activeReport.corrections.some((item) => item.part === index) && (
                <ul className="speaking-corrections">
                  {activeReport.corrections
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
