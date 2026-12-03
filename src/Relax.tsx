import {
  ArrowRight,
  Check,
  Flower2,
  Leaf,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  Sprout,
  Wind,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { puzzles, wordPairs } from "./content";
import { Dialog, IconBox } from "./ui";

const patterns = { "4–4–4": [4, 4, 4], "4–7–8": [4, 7, 8] } as const;
const phaseNames = ["Hít vào", "Giữ hơi", "Thở ra"];

export function Breathing({ onDone }: { onDone: () => void }) {
  const [pattern, setPattern] = useState<keyof typeof patterns>("4–4–4");
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(0);
  const completed = useRef(false);
  const [inhale, hold, exhale] = patterns[pattern];
  const sec = Math.floor(elapsed / 1000);
  const cycle = elapsed % ((inhale + hold + exhale) * 1000);
  const phase = cycle < inhale * 1000 ? 0 : cycle < (inhale + hold) * 1000 ? 1 : 2;
  const scale =
    phase === 0
      ? 0.76 + 0.24 * (cycle / (inhale * 1000))
      : phase === 1
        ? 1
        : 1 - (0.24 * (cycle - (inhale + hold) * 1000)) / (exhale * 1000);
  const finished = sec >= 60;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setElapsed(Math.min(60_000, Date.now() - started.current)),
      100,
    );
    return () => window.clearInterval(id);
  }, [running]);
  useEffect(() => {
    if (finished && !completed.current) {
      completed.current = true;
      setRunning(false);
      onDone();
    }
  }, [finished, onDone]);
  function reset() {
    setRunning(false);
    setElapsed(0);
    completed.current = false;
  }
  function toggle() {
    if (running) {
      setRunning(false);
      return;
    }
    if (finished) reset();
    started.current = Date.now() - (finished ? 0 : elapsed);
    setRunning(true);
  }
  return (
    <div className="breathing">
      <p>
        Ngồi thoải mái và thả lỏng vai. Hãy thở theo nhịp dễ chịu với bạn; bạn có thể dừng bất cứ
        lúc nào.
      </p>
      <div className="chips breathing-pattern" aria-label="Nhịp thở">
        {(Object.keys(patterns) as (keyof typeof patterns)[]).map((item) => (
          <button
            className={item === pattern ? "chip-active" : ""}
            aria-pressed={item === pattern}
            key={item}
            onClick={() => {
              if (item !== pattern) {
                reset();
                setPattern(item);
              }
            }}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="orb-field">
        <div className="orb-ring" />
        <div className="orb" style={{ "--orb-scale": finished ? 0.76 : scale } as CSSProperties} />
        <div className="orb-label">
          <span aria-live="polite">
            {finished
              ? "Hoàn thành"
              : running
                ? phaseNames[phase]
                : elapsed
                  ? "Tạm dừng"
                  : "Thả lỏng"}
          </span>
          <span>{60 - sec}s</span>
        </div>
      </div>
      <div className="center-actions">
        <button className="button button-primary" onClick={toggle}>
          {running ? <Pause size={17} /> : <Play size={17} />}
          {running ? "Tạm dừng" : finished ? "Thở lại" : elapsed ? "Tiếp tục" : "Bắt đầu"}
        </button>
        {elapsed > 0 && !finished && (
          <button className="icon-button" onClick={reset} title="Đặt lại" aria-label="Đặt lại">
            <RotateCcw size={17} />
          </button>
        )}
      </div>
    </div>
  );
}

function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function WordGarden({ onDone }: { onDone: () => void }) {
  const [round, setRound] = useState(() => shuffled(wordPairs).slice(0, 4));
  const [meanings, setMeanings] = useState(() => shuffled(round.map((_, i) => i)));
  const [selected, setSelected] = useState<number>();
  const [matched, setMatched] = useState<number[]>([]);
  const [message, setMessage] = useState("Chọn một từ bên trái, sau đó chọn nghĩa bên phải.");
  function match(index: number) {
    if (selected === undefined || matched.includes(index)) return;
    if (index !== selected) {
      setMessage("Cặp này chưa đúng. Thử chọn nghĩa khác nhé.");
      return;
    }
    const next = [...matched, index];
    setMatched(next);
    setSelected(undefined);
    if (next.length === round.length) {
      setMessage("Khu vườn đã nở hoa! Bạn đã ghép đúng tất cả.");
      onDone();
    } else setMessage("Một cặp đúng! Hãy chọn từ tiếp theo.");
  }
  function reset() {
    const next = shuffled(wordPairs).slice(0, 4);
    setRound(next);
    setMeanings(shuffled(next.map((_, i) => i)));
    setMatched([]);
    setSelected(undefined);
    setMessage("Chọn một từ bên trái, sau đó chọn nghĩa bên phải.");
  }
  return (
    <div className="mini-game">
      <div className="garden-visual" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) =>
          i < matched.length ? (
            <Flower2 key={i} className="flower-grown" size={27 + i * 4} />
          ) : (
            <Sprout key={i} size={23 + i * 2} />
          ),
        )}
      </div>
      <p className="game-message" role="status">
        {message}
      </p>
      <div className="match-columns">
        <div>
          {round.map(([word], i) => (
            <button
              key={word}
              className={`game-token ${selected === i ? "token-active" : ""} ${matched.includes(i) ? "token-matched" : ""}`}
              lang="en"
              aria-pressed={selected === i}
              disabled={matched.includes(i)}
              onClick={() => setSelected(i)}
            >
              {word}
              {matched.includes(i) && <Check size={15} />}
            </button>
          ))}
        </div>
        <div>
          {meanings.map((i) => (
            <button
              key={round[i][1]}
              className={`game-token ${matched.includes(i) ? "token-matched" : ""}`}
              disabled={selected === undefined || matched.includes(i)}
              onClick={() => match(i)}
            >
              {round[i][1]}
              {matched.includes(i) && <Check size={15} />}
            </button>
          ))}
        </div>
      </div>
      <div className="center-actions">
        <button className="button button-secondary" onClick={reset}>
          <RotateCcw size={16} /> Ván mới
        </button>
      </div>
    </div>
  );
}

function SentencePuzzle({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const puzzle = puzzles[index];
  const [tokens, setTokens] = useState(() => shuffled(puzzles[0].answer));
  const [chosen, setChosen] = useState<string[]>([]);
  const [status, setStatus] = useState<"play" | "retry" | "done">("play");
  function next() {
    const nextIndex = (index + 1) % puzzles.length;
    setIndex(nextIndex);
    setTokens(shuffled(puzzles[nextIndex].answer));
    setChosen([]);
    setStatus("play");
  }
  function check() {
    if (puzzle.answer.every((part, i) => part === chosen[i])) {
      setStatus("done");
      onDone();
    } else setStatus("retry");
  }
  return (
    <div className="mini-game sentence-game">
      <p>Chọn lần lượt các mảnh ghép để tạo một câu tiếng Anh.</p>
      <p className="grammar-note">
        <strong>Gợi ý:</strong> {puzzle.hint}
      </p>
      <div className="sentence-target" lang="en">
        {chosen.length ? (
          chosen.map((part) => (
            <button
              className="game-token token-active"
              key={part}
              disabled={status === "done"}
              onClick={() => {
                setChosen(chosen.filter((item) => item !== part));
                setStatus("play");
              }}
            >
              {part}
            </button>
          ))
        ) : (
          <span>Câu của bạn sẽ hiện ở đây.</span>
        )}
      </div>
      <div className="sentence-source" lang="en">
        {tokens.map((part) => (
          <button
            className="game-token"
            key={part}
            disabled={chosen.includes(part)}
            onClick={() => {
              setChosen([...chosen, part]);
              setStatus("play");
            }}
          >
            {part}
          </button>
        ))}
      </div>
      <p role="status" className="game-message">
        {status === "done"
          ? "Chính xác! Bạn đã ghép được một câu hoàn chỉnh."
          : status === "retry"
            ? "Thứ tự chưa đúng. Bấm vào mảnh đã chọn để đổi vị trí."
            : ""}
      </p>
      <div className="center-actions">
        {status === "done" ? (
          <button className="button button-primary" onClick={next}>
            Câu tiếp theo <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="button button-primary"
            disabled={chosen.length !== tokens.length}
            onClick={check}
          >
            Kiểm tra <Check size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export type BreakMode = "breathing" | "garden" | "puzzle";

const breakInfo = {
  breathing: {
    icon: Wind,
    tone: "sage",
    title: "Thở 60 giây",
    description: "Một phút để thả lỏng vai và đưa sự chú ý về hơi thở.",
    meta: "1 phút",
    cta: "Bắt đầu thở",
  },
  garden: {
    icon: Sprout,
    tone: "amber",
    title: "Word Garden",
    description: "Ghép từ tiếng Anh với nghĩa tiếng Việt và nhìn khu vườn nở hoa.",
    meta: "Không giới hạn giờ",
    cta: "Chơi ghép từ",
  },
  puzzle: {
    icon: Puzzle,
    tone: "lilac",
    title: "Sentence Puzzle",
    description: "Sắp xếp các mảnh ghép thành câu. Không vội, thử bao nhiêu lần cũng được.",
    meta: "Không giới hạn giờ",
    cta: "Chơi xếp câu",
  },
};

export function BreakDialog({
  mode,
  onClose,
  onDone,
  onSwitch,
}: {
  mode: BreakMode;
  onClose: () => void;
  onDone: () => void;
  onSwitch?: (mode: BreakMode) => void;
}) {
  return (
    <Dialog title={onSwitch ? "Nghỉ một chút" : breakInfo[mode].title} onClose={onClose}>
      {onSwitch && (
        <div className="chips break-tabs" aria-label="Chọn hoạt động nghỉ">
          {(Object.keys(breakInfo) as BreakMode[]).map((item) => (
            <button
              key={item}
              className={item === mode ? "chip-active" : ""}
              aria-pressed={item === mode}
              onClick={() => onSwitch(item)}
            >
              {breakInfo[item].title}
            </button>
          ))}
        </div>
      )}
      {mode === "breathing" ? (
        <Breathing onDone={onDone} />
      ) : mode === "garden" ? (
        <WordGarden onDone={onDone} />
      ) : (
        <SentencePuzzle onDone={onDone} />
      )}
    </Dialog>
  );
}

export default function Relax({ onOpen }: { onOpen: (mode: BreakMode) => void }) {
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">
          <Leaf size={15} /> KHOẢNG NGHỈ NHỎ
        </span>
        <h1>Thư giãn</h1>
        <p>Nghỉ ngơi cũng là một phần của việc học.</p>
      </header>
      <div className="relax-hero">
        <div>
          <span className="eyebrow">HỌC THEO NHỊP CỦA BẠN</span>
          <h2>Dừng một chút, thở một chút.</h2>
          <p>
            Không có đồng hồ đếm ngược bắt buộc, không cần điểm số. Chọn một hoạt động khiến bạn
            thấy dễ chịu ngay lúc này.
          </p>
        </div>
        <div className="relax-decoration" aria-hidden="true">
          <Leaf size={106} strokeWidth={0.65} />
          <div />
          <div />
        </div>
      </div>
      <div className="relax-grid">
        {(Object.entries(breakInfo) as [BreakMode, (typeof breakInfo)[BreakMode]][]).map(
          ([mode, item]) => (
            <article className="relax-card surface" key={mode}>
              <IconBox tone={item.tone}>
                <item.icon size={22} />
              </IconBox>
              <span className="metadata">{item.meta}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <button className="text-button" onClick={() => onOpen(mode)}>
                {item.cta} <ArrowRight size={16} />
              </button>
            </article>
          ),
        )}
      </div>
    </>
  );
}
