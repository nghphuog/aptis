import { AudioLines, ClipboardCheck, ExternalLink, KeyRound, LoaderCircle, Play } from "lucide-react";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { prepareSpeakingAudio } from "./speaking-audio";
import {
  asRecord,
  isSpeakingFeedback,
  speakingCriteria,
  speakingTotal,
  type SpeakingFeedback,
  type SpeakingTaskContext,
} from "./speaking-feedback";

let tabKey = "";

function timestamp(second: number) {
  return `${Math.floor(second / 60)}:${String(Math.floor(second % 60)).padStart(2, "0")}`;
}

function SpeakingAssessmentReport({
  report,
  player,
}: {
  report: SpeakingFeedback;
  player: RefObject<HTMLAudioElement | null>;
}) {
  const total = speakingTotal(report);
  const words = report.transcript.match(/[a-z0-9]+(?:['’-][a-z]+)*/gi)?.length ?? 0;
  return (
    <div className="speaking-report">
      <div className="speaking-score-summary">
        <div>
          <strong className="speaking-score">
            {total === undefined ? "Chưa đủ dữ liệu" : `${total}/100`}
          </strong>
          <span className="metadata">Điểm luyện Bloom · 6 tiêu chí có trọng số bằng nhau</span>
        </div>
        <span className="metadata">
          {timestamp(report.duration)} · khoảng {Math.round((words * 60) / report.duration)} từ/phút
        </span>
      </div>
      <p className="speaking-priority">
        <strong>Ưu tiên luyện</strong> {report.priority}
      </p>
      <div className="speaking-criteria">
        {speakingCriteria.map(([id, name]) => {
          const item = report.criteria[id];
          return (
            <details className="answer-detail" key={id}>
              <summary>
                <strong>{name}</strong>
                <span className="tag">
                  {item.score === null ? "Chưa đủ dữ liệu" : `${item.score}/4`}
                </span>
              </summary>
              <div className="answer-detail-content">
                <p>{item.feedback}</p>
                {item.quote && <blockquote lang="en">{item.quote}</blockquote>}
                {item.second !== null && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      const audio = player.current;
                      if (audio && item.second !== null) {
                        audio.currentTime = item.second;
                        void audio.play().catch(() => audio.focus());
                      }
                    }}
                  >
                    <Play size={14} aria-hidden="true" /> Nghe lại khoảng {timestamp(item.second)}
                  </button>
                )}
                <p>
                  <strong>Cách luyện</strong> {item.drill}
                </p>
              </div>
            </details>
          );
        })}
      </div>
      {report.corrections.length > 0 && (
        <details className="transcript">
          <summary>Gợi ý sửa câu đã nói</summary>
          <ul className="speaking-corrections">
            {report.corrections.map(({ heard, better, why }, i) => (
              <li key={i}>
                <del lang="en">{heard}</del>
                <strong lang="en">{better}</strong>
                <small>{why}</small>
              </li>
            ))}
          </ul>
        </details>
      )}
      <details className="transcript">
        <summary>Transcript do AI tạo</summary>
        <p className="attempt-text" lang="en">
          {report.transcript}
        </p>
      </details>
    </div>
  );
}

export default function SpeakingAssessment({
  audio,
  player,
  task,
  report,
  onReport,
}: {
  audio: Blob;
  player: RefObject<HTMLAudioElement | null>;
  task: SpeakingTaskContext;
  report?: SpeakingFeedback;
  onReport: (value: SpeakingFeedback) => void;
}) {
  const keyId = useId();
  const pending = useRef<AbortController>(null);
  const prepared = useRef<Promise<Awaited<ReturnType<typeof prepareSpeakingAudio>>> | null>(null);
  const [key, setKey] = useState("");
  const [usingTabKey, setUsingTabKey] = useState(Boolean(tabKey));
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<"local" | "grade">();
  const [stats, setStats] = useState<{ seconds: number; gaps: number }>();
  const [showForm, setShowForm] = useState(!report);

  useEffect(() => () => pending.current?.abort(), []);
  async function run(kind: "local" | "grade") {
    if (pending.current) return;
    const entered = key.trim() || (usingTabKey ? tabKey : "");
    if (kind === "grade" && !/^sk-[A-Za-z0-9_-]{16,300}$/.test(entered)) {
      setNotice("Nhập khóa OpenAI API hợp lệ để chấm.");
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setNotice("");
    setBusy(kind);
    try {
      prepared.current ??= prepareSpeakingAudio(audio).catch((cause) => {
        prepared.current = null;
        throw cause;
      });
      const result = await prepared.current;
      if (controller.signal.aborted) return;
      setStats({ seconds: result.seconds, gaps: result.gaps });
      if (kind === "local") return;
      const payload = new FormData();
      payload.append("audio", result.wav, "speaking.wav");
      payload.append("task", JSON.stringify(task));
      const response = await fetch(`${import.meta.env.BASE_URL}api/speaking-feedback`, {
        method: "POST",
        headers: { Authorization: `Bearer ${entered}` },
        body: payload,
        signal: controller.signal,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          if (tabKey === entered) tabKey = "";
          setUsingTabKey(false);
        }
        const problem = asRecord(data)?.error;
        throw new Error(
          typeof problem === "string" ? problem : "Không kết nối được dịch vụ chấm Speaking.",
        );
      }
      if (!isSpeakingFeedback(data)) throw new Error("Báo cáo trả về chưa đúng định dạng.");
      if (controller.signal.aborted) return;
      tabKey = entered;
      setKey("");
      setUsingTabKey(true);
      onReport(data);
      setShowForm(false);
    } catch (cause) {
      if (!controller.signal.aborted)
        setNotice(cause instanceof Error ? cause.message : "Chưa xử lý được bản thu.");
    } finally {
      if (pending.current === controller) pending.current = null;
      if (!controller.signal.aborted) setBusy(undefined);
    }
  }

  return (
    <section className="speaking-assessment" data-game-quiet="" aria-label="Chấm điểm Speaking">
      <header className="between">
        <h3>
          <ClipboardCheck size={19} aria-hidden="true" /> Chấm điểm Speaking
        </h3>
        {report && !showForm && (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => setShowForm(true)}
          >
            Chấm lại
          </button>
        )}
      </header>
      <p className="metadata">
        Thang điểm luyện Bloom. Nhận xét dựa trên bản thu và yêu cầu của đề, có thể nghe hoặc chép
        sai một số đoạn.
      </p>
      <details className="transcript">
        <summary>Cách tính điểm</summary>
        <p>
          Mỗi tiêu chí dùng thang 0–4, từ chưa thể hiện đến thể hiện vững trong đề đang luyện. Điểm
          trên 100 là trung bình của sáu tiêu chí quy đổi khi cả sáu có đủ bằng chứng.
        </p>
        <p>Bloom tham chiếu nhóm tiêu chí Aptis. Điểm và góp ý là kết quả luyện tập do AI tạo.</p>
      </details>
      {showForm && (
        <div className="speaking-grade-form">
          <div className="between">
            <button
              type="button"
              className="button button-quiet"
              onClick={() => void run("local")}
              disabled={!!busy}
            >
              <AudioLines size={16} aria-hidden="true" /> Kiểm tra bản thu trên máy
            </button>
            {usingTabKey && (
              <button
                type="button"
                className="text-button"
                disabled={!!busy}
                onClick={() => {
                  tabKey = "";
                  setUsingTabKey(false);
                  setKey("");
                }}
              >
                Xóa khóa khỏi tab
              </button>
            )}
          </div>
          {stats && (
            <p className="metadata" role="status">
              {timestamp(stats.seconds)} · {stats.gaps} khoảng âm lượng thấp từ 1 giây trở lên. Đây
              là số đo âm lượng của bản ghi.
            </p>
          )}
          <label className="field-label" htmlFor={keyId}>
            Khóa OpenAI API
          </label>
          <div className="speaking-key-input">
            <KeyRound size={17} aria-hidden="true" />
            <input
              id={keyId}
              type="password"
              autoComplete="off"
              spellCheck={false}
              maxLength={303}
              placeholder={usingTabKey ? "Đang dùng khóa đã nhập trong tab" : "sk-…"}
              value={key}
              onChange={(event) => setKey(event.target.value)}
              disabled={!!busy}
            />
          </div>
          <p className="metadata">
            Khi bấm chấm, bản thu và đề được gửi đến OpenAI qua máy chủ Bloom. Khóa chỉ giữ trong
            tab. Lượt chấm dùng hạn mức và chi phí API của bạn.
          </p>
          <div className="between speaking-grade-actions">
            <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer">
              Lấy khóa OpenAI API <ExternalLink size={13} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="button button-primary"
              disabled={!!busy}
              onClick={() => void run("grade")}
            >
              {busy === "grade" && <LoaderCircle size={16} aria-hidden="true" />}
              {busy === "grade" ? "Đang chấm…" : "Chấm Speaking bằng AI"}
            </button>
          </div>
          {notice && (
            <p role="alert" className="error-text">
              {notice}
            </p>
          )}
        </div>
      )}
      {report && <SpeakingAssessmentReport report={report} player={player} />}
    </section>
  );
}
