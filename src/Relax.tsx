import {
  ArrowRight,
  Check,
  Flower2,
  Leaf,
  MapPin,
  MessageCircle,
  Pause,
  Play,
  Puzzle,
  RotateCcw,
  Sprout,
  Wind,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import ReorderPieces from "./ReorderPieces";
import AnswerFeedback from "./AnswerFeedback";
import {
  dialogueStages, gardenStages, phraseStages, puzzleStages, type RelaxChoice,
} from "./relax-bank";
import { useGameSound } from "./GameSound";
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

const gameStages = { garden: gardenStages, puzzle: puzzleStages, phrases: phraseStages, dialogue: dialogueStages };
type GameMode = keyof typeof gameStages;
export type BreakMode = "breathing" | GameMode;

function WordGarden({ items, onDone }: { items: (typeof gardenStages)[number]["items"]; onDone: () => void }) {
  const [meanings] = useState(() => shuffled(items.map((_, i) => i)));
  const [selected, setSelected] = useState<number>();
  const [matched, setMatched] = useState<number[]>([]);
  const [reaction, setReaction] = useState<{ id: number; correct: boolean }>();
  const play = useGameSound();
  function match(index: number) {
    if (selected === undefined || matched.includes(index)) return;
    const correct = index === selected;
    setReaction((previous) => ({ id: (previous?.id ?? 0) + 1, correct }));
    play(correct ? "correct" : "retry");
    if (!correct) return;
    const next = [...matched, index];
    setMatched(next);
    setSelected(undefined);
    if (next.length === items.length) onDone();
  }

  return (
    <div className="mini-game">
      <div className="garden-visual" aria-hidden="true">
        {items.map(([word], i) => i < matched.length
          ? <Flower2 key={word} className="flower-grown" size={27 + i * 4} />
          : <Sprout key={word} size={23 + i * 2} />)}
      </div>
      <p className="metadata">Đã ghép {matched.length}/{items.length} cặp</p>
      {reaction ? (
        <AnswerFeedback key={reaction.id} correct={reaction.correct}>
          <p>{reaction.correct ? "Một cặp đúng!" : "Thử chọn nghĩa khác nhé."}</p>
        </AnswerFeedback>
      ) : <p className="game-message">Chọn một từ, sau đó chọn nghĩa tương ứng.</p>}
      <div className="match-columns">
        <div role="group" aria-label="Cụm từ tiếng Anh">
          {items.map(([word], i) => (
            <button
              type="button"
              key={word}
              className={`game-token ${selected === i ? "token-active" : ""} ${matched.includes(i) ? "token-matched" : ""}`}
              lang="en"
              aria-pressed={selected === i}
              disabled={matched.includes(i)}
              onClick={() => setSelected(i)}
            >
              {word}
              {matched.includes(i) && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Nghĩa tiếng Việt">
          {meanings.map((i) => (
            <button
              type="button"
              key={items[i][1]}
              className={`game-token ${matched.includes(i) ? "token-matched" : ""}`}
              disabled={selected === undefined || matched.includes(i)}
              onClick={() => match(i)}
            >
              {items[i][1]}
              {matched.includes(i) && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function RoundProgress({ answered, total }: { answered: number; total: number }) {
  return (
    <div className="relax-round-progress">
      <span className="metadata">Đã hoàn thành {answered}/{total} câu</span>
      <progress value={answered} max={total} aria-label="Tiến độ màn chơi" />
    </div>
  );
}

function SentencePuzzle({ items, onDone }: { items: (typeof puzzleStages)[number]["items"]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const play = useGameSound();
  return (
    <>
      <SentencePrompt key={index} item={items[index]} index={index} total={items.length}
        onAnswer={(correct) => {
          play(correct ? "correct" : "retry");
          if (correct && index === items.length - 1) onDone();
        }}
        onNext={index < items.length - 1 ? () => setIndex(index + 1) : undefined}
      />
    </>
  );
}

function SentencePrompt({
  item, index, total, onAnswer, onNext,
}: {
  item: (typeof puzzleStages)[number]["items"][number];
  index: number;
  total: number;
  onAnswer: (correct: boolean) => void;
  onNext?: () => void;
}) {
  const [tokens] = useState(() => {
    const mixed = shuffled(item.pieces);
    if (mixed.every((piece, i) => piece === item.pieces[i])) mixed.push(mixed.shift()!);
    return mixed;
  });
  const [chosen, setChosen] = useState<number[]>([]);
  const [status, setStatus] = useState<"play" | "retry" | "done">("play");
  const [checks, setChecks] = useState(0);
  const solved = status === "done";
  return (
    <div className="mini-game sentence-game">
      <RoundProgress answered={index + Number(solved)} total={total} />
      <p className="grammar-note"><strong>Ghép câu tiếng Anh</strong> {item.hint}</p>
      <ReorderPieces pieces={tokens} order={chosen} locked={solved} compact onChange={(order) => {
        setChosen(order);
        setStatus("play");
      }} />
      {status !== "play" && (
        <AnswerFeedback key={checks} correct={solved}>
          {solved ? <p lang="en">{item.pieces.join(" ")}</p> : <p>Thử đổi vị trí các mảnh ghép rồi kiểm tra lại.</p>}
        </AnswerFeedback>
      )}
      <div className="center-actions">
        {solved ? onNext && (
          <button type="button" className="button button-primary" onClick={onNext}>
            Câu tiếp theo <ArrowRight size={16} />
          </button>
        ) : (
          <button type="button" className="button button-primary" disabled={chosen.length !== tokens.length}
            onClick={() => {
              const correct = item.pieces.every((piece, i) => piece === tokens[chosen[i]]);
              setChecks((count) => count + 1);
              setStatus(correct ? "done" : "retry");
              onAnswer(correct);
            }}>
            Kiểm tra <Check size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

function ChoiceGame({ items, onDone }: { items: readonly RelaxChoice[]; onDone: () => void }) {
  const play = useGameSound();
  const [options] = useState(() => items.map((item) => shuffled(item.options)));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const item = items[index];
  return (
    <div className="mini-game">
      <RoundProgress answered={index + Number(solved)} total={items.length} />
      <p className="relax-prompt" lang="en">{item.prompt}</p>
      <div className="relax-answers" role="group" aria-label="Đáp án">
        {options[index].map((option) => (
          <button className={`game-token${solved && option === item.options[0] ? " token-matched" : ""}`}
            type="button" key={option} lang="en" disabled={solved || wrong.includes(option)} onClick={() => {
              const correct = option === item.options[0];
              play(correct ? "correct" : "retry");
              if (!correct) {
                setWrong([...wrong, option]);
                return;
              }
              setSolved(true);
              if (index === items.length - 1) onDone();
            }}>
            {option}
            {solved && option === item.options[0] && <Check size={16} aria-hidden="true" />}
          </button>
        ))}
      </div>
      {solved ? <AnswerFeedback correct><p>{item.explanation}</p></AnswerFeedback>
        : wrong.length > 0 && <AnswerFeedback key={wrong.length} correct={false}><p>Thử lựa chọn khác nhé.</p></AnswerFeedback>}
      {solved && index < items.length - 1 && (
        <div className="center-actions">
          <button type="button" className="button button-primary" onClick={() => {
            setIndex(index + 1);
            setWrong([]);
            setSolved(false);
          }}>Câu tiếp theo <ArrowRight size={16} /></button>
        </div>
      )}
    </div>
  );
}

const breakInfo = {
  breathing: {
    icon: Wind, tone: "sage", title: "Thở 60 giây",
    description: "Một phút để thả lỏng vai và tập trung vào hơi thở.", cta: "Bắt đầu thở",
  },
  garden: {
    icon: Sprout, tone: "sage", title: "Word Garden",
    description: "Ghép cụm từ tiếng Anh với nghĩa tiếng Việt theo từng chủ đề.", cta: "Chơi ghép từ",
  },
  puzzle: {
    icon: Puzzle, tone: "lilac", title: "Sentence Puzzle",
    description: "Kéo hoặc bấm vào các mảnh để xếp thành câu.", cta: "Chơi xếp câu",
  },
  phrases: {
    icon: MapPin, tone: "amber", title: "Phrase Trail",
    description: "Điền từ vào chỗ trống để luyện các cụm từ thường gặp.", cta: "Chơi điền từ",
  },
  dialogue: {
    icon: MessageCircle, tone: "blue", title: "Everyday English",
    description: "Chọn cách hồi đáp phù hợp trong những cuộc trò chuyện hằng ngày.", cta: "Chơi hội thoại",
  },
};

function StagedGame({ mode, onDone }: { mode: GameMode; onDone: () => void }) {
  const [stage, setStage] = useState(0);
  const [replay, setReplay] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const stages = gameStages[mode];
  const next = stage + 1;
  function start(index: number) {
    setStage(index);
    setFinished(false);
    setReplay((count) => count + 1);
  }
  function finish() {
    setFinished(true);
    setCompleted((seen) => seen.includes(stage) ? seen : [...seen, stage]);
    onDone();
  }
  return (
    <div className="relax-stage">
      <label className="relax-stage-picker">
        <span>Chọn màn</span>
        <select value={stage} onChange={(event) => start(Number(event.target.value))}>
          {stages.map(({ name }, index) => (
            <option key={name} value={index}>
              {index + 1}. {name}{completed.includes(index) ? " · Hoàn thành" : ""}
            </option>
          ))}
        </select>
      </label>
      <div key={replay}>
        {mode === "garden" ? <WordGarden items={gardenStages[stage].items} onDone={finish} />
          : mode === "puzzle" ? <SentencePuzzle items={puzzleStages[stage].items} onDone={finish} />
          : <ChoiceGame items={gameStages[mode][stage].items} onDone={finish} />}
      </div>
      {finished && (
        <div className="relax-complete">
          <p role="status"><Check size={16} aria-hidden="true" /> Hoàn thành màn · {completed.length}/{stages.length} màn đã chơi</p>
          <div className="between">
            <button type="button" className="button button-quiet" onClick={() => start(stage)}>
              <RotateCcw size={16} /> Chơi lại màn
            </button>
            {next < stages.length && (
              <button type="button" className="button button-primary" onClick={() => start(next)}>
                Màn tiếp theo <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function BreakDialog({ mode, onClose, onDone, onSwitch }: {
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
            <button type="button" key={item} className={item === mode ? "chip-active" : ""}
              aria-pressed={item === mode} onClick={() => onSwitch(item)}>
              {breakInfo[item].title}
            </button>
          ))}
        </div>
      )}
      {mode === "breathing" ? <Breathing onDone={onDone} /> : <StagedGame key={mode} mode={mode} onDone={onDone} />}
    </Dialog>
  );
}

const games = Object.keys(gameStages) as GameMode[];

export default function Relax({ onOpen }: { onOpen: (mode: BreakMode) => void }) {
  return (
    <>
      <header className="page-heading relax-heading">
        <h1>Thư giãn</h1>
      </header>
      <div className="relax-hero">
        <div>
          <h2>Thở 60 giây</h2>
          <p>{breakInfo.breathing.description}</p>
          <button type="button" className="button button-primary" onClick={() => onOpen("breathing")}>
            <Wind size={17} aria-hidden="true" /> {breakInfo.breathing.cta}
          </button>
        </div>
        <div className="relax-decoration" aria-hidden="true">
          <Leaf size={106} strokeWidth={0.65} />
          <div />
          <div />
        </div>
      </div>
      <section aria-labelledby="relax-games-title" className="relax-games">
        <div className="section-heading">
          <h2 id="relax-games-title">Chơi nhẹ với tiếng Anh</h2>
          <span className="metadata">Chơi theo nhịp của bạn</span>
        </div>
        <div className="relax-grid">
          {games.map((mode) => {
            const item = breakInfo[mode];
            const stages = gameStages[mode];
            const count = stages.reduce((sum, stage) => sum + stage.items.length, 0);
            return (
              <article className="relax-card surface" key={mode}>
                <IconBox tone={item.tone}><item.icon size={22} /></IconBox>
                <span className="metadata">{stages.length} màn · {count} {mode === "garden" ? "cặp từ" : "câu"}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <button className="text-button" type="button" onClick={() => onOpen(mode)}>
                  {item.cta} <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
