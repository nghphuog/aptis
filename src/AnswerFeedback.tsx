import { Check, Lightbulb } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { useGameSound } from "./GameSound";

const sparkle = `${import.meta.env.BASE_URL}effects/bloom-spark.webp`;

export default function AnswerFeedback({
  correct,
  animate = true,
  children,
}: {
  correct: boolean;
  animate?: boolean;
  children?: ReactNode;
}) {
  const feedback = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const play = useGameSound();
  useEffect(() => {
    if (!animate || played.current) return;
    played.current = true;
    play(correct ? "correct" : "retry", feedback.current ?? undefined);
  }, [animate, correct, play]);
  return (
    <div
      ref={feedback}
      className="answer-feedback"
      data-feedback={correct ? "correct" : "retry"}
      data-animate={animate || undefined}
      role="status"
    >
      <span className="feedback-icon" aria-hidden="true">
        {correct ? <Check size={19} /> : <Lightbulb size={19} />}
      </span>
      <div>
        <strong>{correct ? "Chính xác!" : "Chưa đúng"}</strong>
        {children}
      </div>
      {correct && animate && (
        <span
          className="feedback-spark"
          aria-hidden="true"
          style={{ backgroundImage: `url(${sparkle})` }}
        />
      )}
    </div>
  );
}
