import {
  BookOpen,
  Check,
  Compass,
  Flag,
  Footprints,
  LockKeyhole,
  Map,
  Sparkles,
} from "lucide-react";
import { createContext, useContext, useRef, useState, type CSSProperties } from "react";
import PixelEffect, { useQuestMotion, type QuestCue, type QuestEffect } from "./PixelEffect";
import { Dialog } from "./ui";

export const StudyGameContext = createContext({ active: false, motion: false });

export function useQuestEffects() {
  const { active, motion } = useContext(StudyGameContext);
  const animate = useQuestMotion(active && motion);
  const sequence = useRef(0);
  const [cue, setCue] = useState<QuestCue>();
  function fire(effect: QuestEffect, combo?: number) {
    if (animate) setCue({ effect, id: ++sequence.current, combo });
  }
  return { active, animate, cue, fire };
}

export type Stop = "locked" | "open" | "answered" | "correct" | "retry";
const stopNames: Record<Stop, string> = {
  locked: "chưa mở",
  open: "chưa trả lời",
  answered: "đã chọn đáp án",
  correct: "đúng",
  retry: "cần ôn lại",
};

type TrailProps = {
  index: number;
  stops: Stop[];
  flags: Record<number, boolean>;
  guided: boolean;
  combo: number;
  kind?: string;
  direction: "forward" | "back";
  animate: boolean;
  cue?: QuestCue;
  onMove: (index: number) => void;
};

export default function QuestTrail({
  index,
  stops,
  flags,
  guided,
  combo,
  kind,
  direction,
  animate,
  cue,
  onMove,
}: TrailProps) {
  const [showMap, setShowMap] = useState(false);
  const count = stops.length;
  const shown = Math.min(7, count);
  const start = Math.max(0, Math.min(index - Math.floor(shown / 2), count - shown));
  const finished = stops.filter((status) =>
    guided ? status === "correct" || status === "retry" : status === "answered",
  ).length;
  const flagCount = Object.values(flags).filter(Boolean).length;

  function stopButton(position: number, full = false) {
    const status = stops[position];
    return (
      <li key={position}>
        <button
          type="button"
          className="quest-stop"
          data-stop={status}
          aria-current={position === index ? "step" : undefined}
          aria-label={`Câu ${position + 1}, ${stopNames[status]}${flags[position] ? ", đã đánh dấu" : ""}`}
          disabled={status === "locked"}
          data-game-silent=""
          onClick={() => {
            if (full) setShowMap(false);
            onMove(position);
          }}
        >
          <span>{position + 1}</span>
          {status === "locked" && (
            <LockKeyhole className="quest-stop-mark" size={10} aria-hidden="true" />
          )}
          {flags[position] && (
            <Flag className="quest-stop-mark quest-flag-mark" size={11} aria-hidden="true" />
          )}
        </button>
      </li>
    );
  }

  return (
    <section className="quest-field" data-zone={kind} aria-label="Tiến trình câu hỏi">
      <div
        className="quest-scene"
        style={{ "--runner-progress": (index - start + 0.5) / shown } as CSSProperties}
      >
        <div className="quest-world" aria-hidden="true" />
        <div className="quest-hud">
          <span className="quest-position">
            <Compass size={15} aria-hidden="true" /> Câu {index + 1}/{count}
          </span>
          <span className="quest-progress">
            <Check size={15} aria-hidden="true" /> {finished}/{count}{" "}
            {guided ? "đã kiểm tra" : "đã trả lời"}
          </span>
          {guided && combo >= 2 && (
            <span className="quest-combo">
              <Sparkles size={14} aria-hidden="true" /> Chuỗi {combo} câu đúng
            </span>
          )}
        </div>
        <span className="quest-runner" aria-hidden="true" data-direction={direction}>
          <span key={index} className="quest-runner-sprite" />
        </span>
        {animate && cue && <PixelEffect cue={cue} animate={animate} />}
      </div>
      <div className="quest-path">
        <ol
          className="quest-track"
          aria-label="Các câu gần vị trí hiện tại"
          style={{ "--quest-nodes": shown } as CSSProperties}
        >
          {stops.slice(start, start + shown).map((_, offset) => stopButton(start + offset))}
        </ol>
        <button
          type="button"
          className="button button-secondary quest-map-button"
          onClick={() => setShowMap(true)}
        >
          <Map size={16} aria-hidden="true" /> Bản đồ
          {flagCount > 0 && <small aria-label={`${flagCount} câu đã đánh dấu`}>{flagCount}</small>}
        </button>
      </div>
      {showMap && (
        <Dialog title="Bản đồ câu hỏi" onClose={() => setShowMap(false)}>
          <p className="metadata">
            {finished}/{count}{" "}
            {guided
              ? "câu đã kiểm tra. Làm bài để mở các câu tiếp theo."
              : "câu đã trả lời. Bạn có thể chuyển đến bất kỳ câu nào."}
          </p>
          <ol className="quest-map-grid" aria-label="Tất cả câu hỏi">
            {stops.map((_, position) => stopButton(position, true))}
          </ol>
          <p className="quest-map-legend metadata">
            <Flag size={14} aria-hidden="true" />{" "}
            {flagCount
              ? `${flagCount} câu đã đánh dấu để xem lại`
              : "Dùng nút Đánh dấu trong câu hỏi để dễ quay lại."}
          </p>
        </Dialog>
      )}
    </section>
  );
}

export function QuestCheckpoint({
  label,
  detail,
  cue,
  animate,
}: {
  label: string;
  detail: string;
  cue?: QuestCue;
  animate: boolean;
}) {
  return (
    <div className="quest-checkpoint">
      <div className="quest-world" aria-hidden="true" />
      <span className="quest-checkpoint-icon" aria-hidden="true">
        <Footprints size={19} />
      </span>
      <div>
        <strong>{label}</strong>
        <small>
          <BookOpen size={13} aria-hidden="true" /> {detail}
        </small>
      </div>
      {animate && cue && <PixelEffect cue={cue} animate={animate} />}
    </div>
  );
}
