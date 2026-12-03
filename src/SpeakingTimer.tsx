import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useEffect, useState } from "react";

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const speakingIntervals = [
  { label: "Mỗi câu trả lời", seconds: 30 },
  { label: "Mỗi câu trả lời", seconds: 45 },
  { label: "Mỗi câu trả lời", seconds: 45 },
  { label: "Trình bày", seconds: 120 },
] as const;

export default function SpeakingTimer({ part }: { part: number }) {
  const response = speakingIntervals[part];
  const [phase, setPhase] = useState<"prep" | "answer">(part === 3 ? "prep" : "answer");
  const limit = phase === "prep" ? 60 : response.seconds;
  const [remaining, setRemaining] = useState(limit);
  const [deadline, setDeadline] = useState<number>();

  useEffect(() => {
    if (deadline === undefined) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (!next) setDeadline(undefined);
    };
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [deadline]);

  function choosePhase(next: "prep" | "answer") {
    setDeadline(undefined);
    setRemaining(next === "prep" ? 60 : response.seconds);
    setPhase(next);
  }

  return (
    <details className="transcript speaking-timer">
      <summary>
        <Timer size={17} /> Đồng hồ luyện Nói (tùy chọn)
      </summary>
      {part === 3 && (
        <div className="chips speaking-clock-phases" aria-label="Chọn giai đoạn">
          <button
            type="button"
            className={phase === "prep" ? "chip-active" : ""}
            aria-pressed={phase === "prep"}
            onClick={() => choosePhase("prep")}
          >
            Chuẩn bị · 1 phút
          </button>
          <button
            type="button"
            className={phase === "answer" ? "chip-active" : ""}
            aria-pressed={phase === "answer"}
            onClick={() => choosePhase("answer")}
          >
            Trình bày · 2 phút
          </button>
        </div>
      )}
      <div className="between speaking-clock-controls">
        <div className="speaking-clock-face">
          <span className="metadata">{phase === "prep" ? "Chuẩn bị" : response.label}</span>
          <strong role="timer" aria-live="off">
            {formatTime(remaining)}
          </strong>
        </div>
        <div className="speaking-clock-buttons">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              if (deadline !== undefined) {
                setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
                setDeadline(undefined);
              } else {
                const next = remaining || limit;
                setRemaining(next);
                setDeadline(Date.now() + next * 1000);
              }
            }}
          >
            {deadline !== undefined ? <Pause size={16} /> : <Play size={16} />}
            {deadline !== undefined
              ? "Tạm dừng"
              : remaining === limit || remaining === 0
                ? "Bắt đầu"
                : "Tiếp tục"}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Đặt lại đồng hồ"
            title="Đặt lại đồng hồ"
            onClick={() => choosePhase(phase)}
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </div>
      <p className="metadata" role="status">
        {remaining === 0
          ? phase === "prep"
            ? "Hết thời gian chuẩn bị. Chọn Trình bày khi bạn sẵn sàng."
            : "Hết mốc thời gian luyện. Bạn vẫn có thể tiếp tục nói."
          : "Đồng hồ không tự bật, dừng ghi âm hay nộp bài."}
      </p>
    </details>
  );
}
