import { ArrowLeft, ArrowRight, Clock3, Mic } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Level } from "./content";
import { speakingTaskContext } from "./speaking-task";
import { examSpeaking } from "./strict-exam-bank";
import type { Result } from "./Study";

type Step = { index: number; deadline: number; phase: "prep" | "record" | "saving" };

export default function ExamSpeaking({
  level,
  onSave,
  onContinue,
  onExit,
  finishLabel,
}: {
  level: Level;
  onSave: (result: Result, seconds: number) => string | void;
  onContinue: () => void;
  onExit: () => void;
  finishLabel: string;
}) {
  const [step, setStep] = useState<Step>();
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const stream = useRef<MediaStream>(null);
  const current = useRef<MediaRecorder>(null);
  const active = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const advance = useRef<() => void>(() => {});
  const item = step ? examSpeaking[step.index] : undefined;

  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      if (current.current) {
        current.current.onstop = null;
        if (current.current.state !== "inactive") current.current.stop();
      }
      stream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);
  useEffect(() => {
    if (!step || step.phase === "saving") return;
    function tick() {
      const time = Date.now();
      setNow(time);
      if (step && time >= step.deadline) advance.current();
    }
    const timer = window.setInterval(tick, 150);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [step]);
  useEffect(() => {
    if (step?.phase !== "saving") heading.current?.focus({ preventScroll: true });
  }, [step?.index, step?.phase]);

  function release() {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  }
  function fail() {
    if (current.current) current.current.onstop = null;
    current.current = null;
    release();
    setStep(undefined);
    setDone(true);
    setError("Micro bị ngắt. Các câu đã ghi âm vẫn có trong Báo cáo & dữ liệu.");
  }
  function launch(index: number, prepared = false) {
    const entry = examSpeaking[index];
    if (!active.current) return;
    if (!entry) {
      release();
      setDone(true);
      setStep(undefined);
      return;
    }
    const time = Date.now();
    setNow(time);
    if (entry.prep && !prepared) {
      setStep({ index, phase: "prep", deadline: time + entry.prep * 1000 });
      return;
    }
    const media = stream.current;
    if (!media?.getAudioTracks().some((track) => track.readyState === "live")) {
      fail();
      return;
    }
    try {
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(media);
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = fail;
      recorder.onstop = () => {
        if (!active.current || current.current !== recorder) return;
        current.current = null;
        const recorded = new Blob(chunks, {
          type: recorder.mimeType || chunks[0]?.type || "audio/webm",
        });
        const duration = Math.max(0, Math.min(entry.seconds, (Date.now() - time) / 1000));
        if (recorded.size && duration >= 1) {
          onSave(
            {
              title: `Thi tính giờ · Speaking · Part ${entry.part} · Câu ${entry.question}/${entry.total}`,
              audio: recorded,
              speakingTask: {
                ...speakingTaskContext(entry.task, level),
                part: entry.part,
                question: entry.question,
              },
            },
            Math.round(duration),
          );
          setSaved((items) => [
            ...items,
            `Part ${entry.part} · Câu ${entry.question}/${entry.total}`,
          ]);
        }
        launch(index + 1);
      };
      recorder.start(250);
      current.current = recorder;
      setStep({ index, phase: "record", deadline: time + entry.seconds * 1000 });
    } catch {
      fail();
    }
  }

  advance.current = () => {
    if (!step) return;
    if (step.phase === "prep") {
      launch(step.index, true);
    } else if (step.phase === "record" && current.current?.state === "recording") {
      setStep({ ...step, phase: "saving" });
      current.current.stop();
    }
  };

  async function start() {
    if (busy) return;
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(
        "Trình duyệt này chưa hỗ trợ ghi âm. Hãy dùng một trình duyệt có quyền truy cập micro.",
      );
      return;
    }
    setBusy(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      launch(0);
    } catch {
      setError("Bloom chưa truy cập được micro. Hãy kiểm tra quyền và thử lại.");
    } finally {
      if (active.current) setBusy(false);
    }
  }

  if (done)
    return (
      <section className="activity-card exam-result">
        <h2>Kết quả Speaking</h2>
        {error && (
          <p role="alert" className="error-text">
            {error}
          </p>
        )}
        <p>
          Đã lưu {saved.length}/{examSpeaking.length} bản thu riêng. Mở Báo cáo &amp; dữ liệu để
          nghe lại và chấm từng câu với Gemini.
        </p>
        {saved.length > 0 && (
          <ul className="metadata">
            {saved.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        )}
        <button type="button" className="button button-primary" onClick={onContinue}>
          {finishLabel}
        </button>
      </section>
    );

  if (!step || !item)
    return (
      <section className="activity-card exam-intro">
        <h2>Kiểm tra micro</h2>
        <p>
          Bloom hiện lần lượt 10 câu và tự ghi âm khi đến lượt nói. Câu cuối có 60 giây chuẩn bị và
          120 giây nói.
        </p>
        <p className="metadata">
          Bản thu được giữ trên thiết bị. Mở báo cáo sau bài thi nếu muốn nghe hoặc chấm.
        </p>
        {error && (
          <p role="alert" className="error-text">
            {error}
          </p>
        )}
        <div className="between">
          <button type="button" className="button button-secondary" onClick={onExit}>
            <ArrowLeft size={16} /> Quay lại
          </button>
          <button
            type="button"
            className="button button-primary"
            onClick={() => void start()}
            disabled={busy}
          >
            <Mic size={16} /> {busy ? "Đang mở micro…" : "Cho phép micro và bắt đầu"}
          </button>
        </div>
      </section>
    );

  const seconds = Math.max(0, Math.ceil((step.deadline - now) / 1000));
  const label =
    step.phase === "prep"
      ? "Chuẩn bị"
      : step.phase === "record"
        ? "Đang ghi âm"
        : "Đang lưu bản thu";
  return (
    <section className="activity-card exam-task">
      <div className="between exam-toolbar">
        <span className="metadata">
          Part {item.part} · Câu {item.question}/{item.total}
        </span>
        <span className="exam-clock" role="timer" aria-label="Thời gian còn lại">
          <Clock3 size={16} /> {seconds} giây
        </span>
        <span role="status" className="metadata">
          {label}
        </span>
      </div>
      <h2 ref={heading} tabIndex={-1}>
        Speaking · Part {item.part}
      </h2>
      {item.task.images && (
        <div
          className={`speaking-pictures${item.task.images.length === 1 ? " picture-single" : ""}`}
        >
          {item.task.images.map((image) => (
            <img
              key={image.path}
              src={`${import.meta.env.BASE_URL}${image.path}`}
              alt={image.alt}
            />
          ))}
        </div>
      )}
      <p className="task-prompt" lang="en">
        {item.task.prompt}
      </p>
      {step.phase === "record" && (
        <div className="end">
          <button
            className="button button-secondary"
            type="button"
            onClick={() => advance.current()}
          >
            Kết thúc câu <ArrowRight size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
