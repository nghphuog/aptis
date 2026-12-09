import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Clock3,
  Flag,
  Footprints,
  Leaf,
  Maximize2,
  Mic,
  Minimize2,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  lessons,
  levels,
  objectiveSkills,
  skills,
  type Level,
  type OpenTask,
  type Question,
  type Skill,
} from "./content";
import { audioBank, speakingBank, writingBank } from "./assessment-bank";
import {
  assessmentQuestions,
  descriptors,
  rubrics,
  summarizeObjective,
  type Answer,
  type Diagnostic,
  type ProductiveResult,
} from "./assessment";
import AnswerFeedback from "./AnswerFeedback";
import ReorderPieces from "./ReorderPieces";
import AssessmentReport, { AssessmentSources } from "./AssessmentReport";
import { TheoryLink } from "./Knowledge";
import { dailyTheory, getKnowledge, questionHint, questionTheory, strategies, tagTask } from "./knowledge-data";
import {
  article,
  coreMock,
  exampleMinutes,
  listeningMock,
  mockSpeaking,
  mockWriting,
  readingMock,
} from "./exam-bank";
import type { Attempt } from "./storage";
import { firstUnanswered, headingOwner, isHeadingMatch } from "./heading-match";
import SpeakingTimer from "./SpeakingTimer";
import { deskImage } from "./ui";
import { questionKey, taskKey } from "./learning-history";
import { availableQuestions, availableTasks, dailyQuestions, practiceSet } from "./practice-bank";
import QuestTrail, { QuestCheckpoint, StudyGameContext, useQuestEffects, type Stop } from "./QuestTrail";
import PixelEffect, { warmQuestEffects } from "./PixelEffect";
import { useGameSound } from "./GameSound";
import SpeakingAssessment from "./SpeakingAssessment";
import { speakingTaskContext } from "./speaking-task";
import type { SpeakingFeedback } from "./speaking-feedback";
import WritingAssessment from "./WritingAssessment";
import { writingSubmission } from "./writing-task";
import { isWritingSubmission, writingWords, type WritingFeedback } from "./writing-feedback";

export type Activity =
  | { type: "daily"; day: number; replay?: boolean }
  | { type: "placement" }
  | { type: "mixed"; level: Level; size: number; theoryId?: string; replay?: boolean }
  | { type: Skill; level: Level; format?: "mock" | "exam"; replay?: boolean };
export type Result = Pick<
  Attempt,
  | "title"
  | "score"
  | "total"
  | "answers"
  | "text"
  | "checklist"
  | "audio"
  | "diagnostic"
  | "taskMeta"
  | "speakingTask"
  | "writingSubmission"
>;

function AnswerSummary({ answers }: { answers: Answer[] }) {
  return (
    <div className="answer-summary">
      {answers.map(({ question, selected }, i) => (
        <details className="answer-detail" key={questionKey(question)}>
          <summary>
            <span className={selected === question.correct ? "answer-good" : "answer-bad"}>
              {selected === question.correct ? <Check size={17} /> : <X size={17} />}
            </span>
            <span>
              {i + 1}. {question.prompt}
            </span>
            <ChevronRight className="detail-chevron" size={16} />
          </summary>
          <div className="answer-detail-content">
            {question.source && (
              <div className="reading-text" lang="en">
                {question.source}
              </div>
            )}
            {question.audioId && <Transcript id={question.audioId} />}
            {question.order && (
              <ol className="review-order" type="A" lang="en">
                {question.order.map((line) => <li key={line}>{line}</li>)}
              </ol>
            )}
            <p>
              Bạn chọn: <strong>{selected < 0 ? "Bỏ trống" : question.choices[selected]}</strong>
            </p>
            <p>
              Đáp án: <strong>{question.choices[question.correct]}</strong>
            </p>
            <p>{question.explanation}</p>
            <TheoryLink id={questionTheory(question)} />
          </div>
        </details>
      ))}
    </div>
  );
}

function Quiz({
  questions,
  onSubmit,
  finishLabel = "Nộp bài",
  showParts = false,
  guided = false,
  onSeen,
}: {
  questions: Question[];
  onSubmit: (answers: Answer[]) => void;
  finishLabel?: string;
  showParts?: boolean;
  guided?: boolean;
  onSeen: (key: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [animatedIndex, setAnimatedIndex] = useState<number>();
  const [choices, setChoices] = useState<Record<number, number>>({});
  const [sequences, setSequences] = useState<Record<number, number[]>>({});
  const [furthest, setFurthest] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flags, setFlags] = useState<Record<number, boolean>>({});
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const quest = useQuestEffects();
  const play = useGameSound();
  const quizRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moving = useRef(false);
  const question = questions[index];
  const visibleQuestion = questionKey(question);
  useEffect(() => onSeen(visibleQuestion), [visibleQuestion, onSeen]);
  useEffect(() => {
    if (!moving.current) return;
    moving.current = false;
    headingRef.current?.focus({ preventScroll: true });
    if (quest.animate) {
      headingRef.current?.closest(".quiz-heading")?.animate(
        [{ transform: `translateX(${direction === "forward" ? 8 : -8}px)`, opacity: 0.8 },
         { transform: "translateX(0)", opacity: 1 }],
        { duration: 235, easing: "ease-out" },
      );
    }
    const top = quizRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 16) window.scrollBy(0, top - 16);
  }, [index]);
  const last = index === questions.length - 1;
  const picked = choices[index];
  const reviewed = guided && checked[index];
  const feedbackRef = useRef<HTMLDivElement>(null);
  const headingMatch = showParts && isHeadingMatch(question);
  const headingStart = headingMatch ? questions.findIndex(isHeadingMatch) : -1;
  const missing = last ? firstUnanswered(questions, choices) : -1;
  const sequence = sequences[index] ?? [];
  function moveTo(next: number) {
    if (next === index) return;
    setAnimatedIndex(undefined);
    setFurthest((visited) => Math.max(visited, next));
    if (quest.active) {
      setDirection(next > index ? "forward" : "back");
      quest.fire("portal");
      if (!questions[next].audioId && quizRef.current) play("travel", quizRef.current);
    }
    moving.current = true;
    setIndex(next);
  }
  function advance() {
    if (guided && !reviewed) {
      setChecked({ ...checked, [index]: true });
      setAnimatedIndex(index);
      const nextCombo = picked === question.correct ? combo + 1 : 0;
      setCombo(nextCombo);
      quest.fire(nextCombo >= 2 ? "combo" : nextCombo === 1 ? "correct" : "retry", nextCombo);
      requestAnimationFrame(() => {
        const panel = feedbackRef.current;
        if (!panel) return;
        const bottom = panel.getBoundingClientRect().bottom;
        const room = window.innerHeight - (window.matchMedia("(max-width: 735px)").matches ? 132 : 75);
        if (bottom > room) window.scrollBy(0, bottom - room);
      });
      return;
    }
    if (!last) return moveTo(index + 1);
    if (missing !== -1) return moveTo(missing);
    const top = quizRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 16) window.scrollBy(0, top - 16);
    onSubmit(questions.map((item, i) => ({ question: item, selected: choices[i] })));
  }
  function arrange(next: number[]) {
    quest.fire("place");
    setSequences({ ...sequences, [index]: next });
    setChoices({
      ...choices,
      [index]: question.choices.indexOf(next.map((item) => "ABC"[item]).join(" → ")),
    });
  }
  const stops = quest.active ? questions.map((item, position): Stop => {
    if (guided && position > furthest) return "locked";
    if (guided && checked[position]) return choices[position] === item.correct ? "correct" : "retry";
    return choices[position] !== undefined && choices[position] >= 0 ? "answered" : "open";
  }) : [];
  const reaction = quest.cue && ["correct", "retry", "combo"].includes(quest.cue.effect);
  return (
    <div className="quiz" ref={quizRef} data-quest={quest.active || undefined} data-game-quiet={question.audioId ? "" : undefined}>
      {quest.active && (
        <QuestTrail index={index} stops={stops} flags={flags} guided={guided} combo={combo}
          kind={question.meta?.skill} direction={direction} animate={quest.animate}
          cue={reaction ? undefined : quest.cue} onMove={moveTo} />
      )}
      <div className="between quiz-meta">
        <span className="quiz-position">Câu {index + 1} / {questions.length}</span>
        <span className="quiz-category">
          {question.meta?.aptisPart || question.kind || "Chọn một đáp án"}
        </span>
        {quest.active && <button type="button" className="button button-quiet quest-flag" aria-pressed={Boolean(flags[index])}
          onClick={() => {
            if (!flags[index]) quest.fire("flag");
            setFlags({ ...flags, [index]: !flags[index] });
          }}>
          <Flag size={15} aria-hidden="true" /> Đánh dấu
        </button>}
      </div>
      <div
        className="meter"
        role="progressbar"
        aria-label="Vị trí câu hỏi"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + 1}
      >
        <div style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <div className="quiz-heading" data-direction={quest.active ? direction : undefined}>
        {quest.active && <span className="quest-question-seal" aria-hidden="true"><BookOpen size={20} /></span>}
        <h2 lang="en" className="question-title" ref={headingRef} tabIndex={-1}>
          {question.prompt}
        </h2>
        {guided && (
          <div className="question-tools">
            <TheoryLink
              key={visibleQuestion}
              id={questionTheory(question)}
              label="Trợ giúp"
              hint={questionHint(question)}
            />
          </div>
        )}
      </div>
      {question.audioId && (
        <ListeningPlayer key={question.audioId} id={question.audioId} />
      )}
      {headingMatch && (
        <details className="transcript mock-reading">
          <summary>
            <BookOpen size={17} /> Đọc toàn văn · How should we measure a library?
          </summary>
          {article.map((text, index) => (
            <p key={text} lang="en">
              <strong>{index + 1}. </strong>
              {text}
            </p>
          ))}
        </details>
      )}
      {question.source && !question.order && (
        <div className="reading-text" lang="en">
          {question.source}
        </div>
      )}
      {headingMatch && (
        <div className="heading-match-tools">
          <p className="metadata">
            Mỗi tiêu đề chỉ dùng cho một đoạn. Bạn có thể chuyển đoạn và quay lại đổi lựa chọn trước
            khi nộp.
          </p>
          <div className="chips" aria-label="Chuyển đoạn trong Reading Part 4">
            {questions.map(
              (item, position) =>
                isHeadingMatch(item) && (
                  <button
                    key={item.prompt}
                    type="button"
                    className={position === index ? "chip-active" : ""}
                    aria-current={position === index ? "step" : undefined}
                    aria-label={`Đoạn ${position - headingStart + 1}${choices[position] !== undefined ? ", đã chọn tiêu đề" : ", chưa chọn tiêu đề"}`}
                    onClick={() => moveTo(position)}
                  >
                    {position - headingStart + 1}
                    {choices[position] !== undefined && <Check size={12} aria-hidden="true" />}
                  </button>
                ),
            )}
          </div>
        </div>
      )}
      {question.order ? (
        <ReorderPieces
          key={visibleQuestion}
          pieces={question.order}
          order={sequence}
          onChange={arrange}
          locked={reviewed}
        />
      ) : (
        <div className="choices" role="group" aria-label="Đáp án">
          {question.choices.map((choice, i) => {
            const owner = headingMatch ? headingOwner(questions, choices, i, index) : -1;
            return (
              <button
                key={choice}
                type="button"
                className={`choice ${picked === i ? "choice-selected" : ""}`}
                aria-pressed={picked === i}
                disabled={reviewed || owner !== -1}
                data-choice-result={
                  reviewed ? i === question.correct ? "correct" : picked === i ? "retry" : undefined : undefined
                }
                onClick={() => setChoices({ ...choices, [index]: i })}
              >
                <span className="choice-letter">{String.fromCharCode(65 + i)}</span>
                <span lang="en">{choice}</span>
                {owner !== -1 && (
                  <small className="heading-used">Đoạn {owner - headingStart + 1}</small>
                )}
                {picked === i && <Check size={17} className="choice-check" />}
              </button>
            );
          })}
        </div>
      )}
      {headingMatch && picked !== undefined && (
        <button
          type="button"
          className="text-button heading-clear"
          onClick={() => {
            const next = { ...choices };
            delete next[index];
            setChoices(next);
          }}
        >
          Bỏ chọn tiêu đề đoạn này
        </button>
      )}
      {reviewed && (
        <div ref={feedbackRef} className={quest.active ? "quest-answer-reaction" : undefined}>
          <AnswerFeedback key={visibleQuestion} correct={picked === question.correct} animate={animatedIndex === index}>
            {picked !== question.correct && <p>Đáp án đúng <strong lang="en">{question.choices[question.correct]}</strong></p>}
            <p>{question.explanation}</p>
          </AnswerFeedback>
          {reaction && quest.animate && animatedIndex === index && <PixelEffect cue={quest.cue} animate />}
        </div>
      )}
      <div className="between quiz-actions quiz-navigation">
        <button
          className="button button-quiet quest-back"
          disabled={index === 0}
          data-game-silent={quest.active ? "" : undefined}
          onClick={() => moveTo(index - 1)}
        >
          <ArrowLeft size={16} /> Câu trước
        </button>
        <button
          className="button button-primary"
          disabled={!headingMatch && (picked === undefined || picked < 0)}
          data-game-silent={quest.active || (guided && !reviewed) || (last && missing === -1) ? "" : undefined}
          onClick={advance}
        >
          {guided && !reviewed ? "Kiểm tra" : last ? (missing === -1 ? finishLabel : "Đến câu chưa trả lời") : "Tiếp theo"}{" "}
          {quest.active && (!guided || reviewed) ? <Footprints size={17} /> : <ArrowRight size={17} />}
        </button>
      </div>
    </div>
  );
}

const scoreOf = (answers: Answer[]) =>
  answers.filter(({ question, selected }) => question.correct === selected).length;

function ResultPanel({
  label,
  subtitle,
  answers,
  children,
}: {
  label: string;
  subtitle: string;
  answers: Answer[];
  children?: ReactNode;
}) {
  return (
    <div className="result">
      <div className="result-banner">
        <CircleCheck size={29} />
        <span className="eyebrow">MỘT BƯỚC TIẾN MỚI</span>
        <h2>{label}</h2>
        <p>{subtitle}</p>
      </div>
      {children}
      <h3>Xem giải thích</h3>
      <AnswerSummary answers={answers} />
    </div>
  );
}

function Daily({
  day,
  target,
  onSave,
  onBreak,
  onExit,
  seen,
  replay,
  onSeen,
}: {
  day: number;
  target: Level;
  onSave: (result: Result) => void;
  onBreak: () => void;
  onExit: () => void;
  seen: ReadonlySet<string>;
  replay: boolean;
  onSeen: (key: string) => void;
}) {
  const [questions] = useState(() => dailyQuestions(day, target, seen, replay));
  const [step, setStep] = useState(0);
  const [thought, setThought] = useState("");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const quest = useQuestEffects();
  const lesson = lessons[day];
  const stages = ["Khởi động", "Kiến thức", "Thực hành", "Tổng kết"];
  function enterStage(next: 0 | 1) {
    quest.fire(next === 1 ? "learn" : "portal");
    setStep(next);
  }
  const challenge =
    target === "B1"
      ? `Dùng “${lesson.words[0][0]}” để viết một câu về bản thân.`
      : target === "B2"
        ? `Dùng “${lesson.words[1][0]}” trong hai câu giải thích quan điểm của bạn về chủ đề hôm nay.`
        : `Dùng “${lesson.words[2][0]}” trong một đoạn ngắn trình bày hai góc nhìn và nêu điều kiện khiến bạn thay đổi quan điểm.`;
  return (
    <div>
      {quest.active && step < 2 && <QuestCheckpoint label={stages[step]} detail={`Chặng ${step + 1}/${stages.length}`} cue={quest.cue} animate={quest.animate} />}
      <ol className="steps" aria-label="Các bước trong bài học">
        {stages.map((stage, i) => (
          <li
            key={stage}
            aria-current={i === step ? "step" : undefined}
            className={i <= step ? "step-active" : ""}
          >
            <span>{i < step ? <Check size={13} /> : i + 1}</span>
            {stage}
          </li>
        ))}
      </ol>
      {step === 0 && (
        <div className="activity-card warmup">
          <span className="eyebrow">
            <Sparkles size={14} /> KHỞI ĐỘNG · 3 PHÚT
          </span>
          <h2 lang="en">{lesson.warmup}</h2>
          <p>
            Thử nghĩ về câu trả lời bằng tiếng Anh. Bạn có thể ghi vài ý nhỏ, hoặc chỉ cần nghĩ
            trong đầu.
          </p>
          <textarea
            aria-label="Ghi chú khởi động"
            placeholder="A few thoughts…"
            rows={4}
            value={thought}
            onChange={(e) => setThought(e.target.value)}
          />
          <div className="end">
            <button className="button button-primary" onClick={() => enterStage(1)}>
              Vào bài học <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
      {step === 1 && (
        <div className="activity-card">
          <span className="eyebrow">
            <BookOpen size={14} /> KIẾN THỨC · 7 PHÚT
          </span>
          <h2>Từ vựng trọng tâm</h2>
          <div className="vocab-list">
            {lesson.words.map(([word, meaning, example]) => (
              <div key={word}>
                <strong lang="en">{word}</strong>
                <span>{meaning}</span>
                <p lang="en">{example}</p>
              </div>
            ))}
          </div>
          <div className="grammar-note">
            <h3 lang="en">{lesson.point}</h3>
            <p>{lesson.rule}</p>
            <p lang="en">
              <em>{lesson.example}</em>
            </p>
          </div>
          <TheoryLink id={dailyTheory[day]} />
          <p className="daily-challenge">
            <strong>Thử thêm · {target}</strong> {challenge}
          </p>
          <div className="between quiz-actions">
            <button className="button button-quiet" onClick={() => enterStage(0)}>
              <ArrowLeft size={16} /> Quay lại
            </button>
            <button className="button button-primary" onClick={() => setStep(2)}>
              Thực hành <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="activity-card">
          {questions.length ? (
            <Quiz
              questions={questions}
              guided
              onSeen={onSeen}
              finishLabel="Xem tổng kết"
              onSubmit={(items) => {
                setAnswers(items);
                setStep(3);
                onSave({
                  title: lesson.title,
                  answers: items,
                  score: scoreOf(items),
                  total: items.length,
                  text: thought || undefined,
                });
              }}
            />
          ) : (
            <div className="empty-state">
              <CircleCheck size={27} />
              <strong>Bạn đã mở hết câu hỏi của bài này</strong>
              <p>Bạn có thể hoàn thành bài để tiếp tục lộ trình.</p>
              <button
                className="button button-primary"
                onClick={() => {
                  onSave({ title: lesson.title, text: thought || undefined });
                  setStep(3);
                }}
              >
                Hoàn thành bài học
              </button>
            </div>
          )}
        </div>
      )}
      {step === 3 && (
        <div className="activity-card">
          <ResultPanel
            label="Xong một bài rồi!"
            subtitle={answers.length
              ? `Bạn trả lời đúng ${scoreOf(answers)}/${answers.length} câu. Tiến độ bài học đã được ghi nhận.`
              : "Tiến độ bài học đã được ghi nhận."}
            answers={answers}
          />
          <div className="between quiz-actions">
            <button className="button button-secondary" onClick={onBreak}>
              <Leaf size={17} /> Nghỉ một chút
            </button>
            <button className="button button-primary" onClick={onExit}>
              Về Hôm nay <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ListeningPlayer({ id }: { id: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed;
  }, [speed]);
  if (!Object.prototype.hasOwnProperty.call(audioBank, id)) return null;
  function replay() {
    const player = audio.current;
    if (!player) return;
    player.currentTime = 0;
    void player.play().catch(() => {});
  }
  return (
    <div className="listening-player" data-game-quiet="">
      <div className="between listening-header">
        <strong>
          <AudioLines size={18} aria-hidden="true" /> Đoạn nghe <span className="metadata">· Giọng đọc mô phỏng</span>
        </strong>
        <div className="chips speed-chips" aria-label="Tốc độ nghe">
          {[0.85, 1, 1.15].map((rate) => (
            <button
              type="button"
              key={rate}
              className={rate === speed ? "chip-active" : ""}
              aria-pressed={rate === speed}
              onClick={() => setSpeed(rate)}
            >
              {rate === 1 ? "1.0" : rate}×
            </button>
          ))}
        </div>
      </div>
      <audio
        ref={audio}
        controls
        preload="metadata"
        aria-label="Đoạn nghe tiếng Anh"
        src={`${import.meta.env.BASE_URL}audio/${id}.mp3?v=kokoro1`}
        onError={() => setFailed(true)}
        onLoadedMetadata={() => {
          setFailed(false);
          if (audio.current) audio.current.playbackRate = speed;
        }}
      >
        Trình duyệt không hỗ trợ phát âm thanh.
      </audio>
      {!failed && <button type="button" className="text-button listening-replay" onClick={replay}>
        <RotateCcw size={15} aria-hidden="true" /> Nghe lại từ đầu
      </button>}
      {failed && (
        <p role="status" className="metadata">
          Chưa tải được đoạn nghe.{" "}
          <button type="button" className="text-button" onClick={() => audio.current?.load()}>Tải lại audio</button>
        </p>
      )}
    </div>
  );
}

function Transcript({ id }: { id: string }) {
  if (!Object.prototype.hasOwnProperty.call(audioBank, id)) return null;
  const item = audioBank[id];
  if (!item) return null;
  const { transcript, keywords } = item;
  const parts = transcript.split(new RegExp(`(${keywords.join("|")})`, "gi"));
  return (
    <details className="transcript">
      <summary>
        <Volume2 size={17} /> Xem lời thoại và từ khóa
      </summary>
      <p lang="en">
        {parts.map((part, i) =>
          keywords.includes(part.toLowerCase()) ? <mark key={i}>{part}</mark> : part,
        )}
      </p>
    </details>
  );
}

function EmptyPractice({
  onExit,
  onReview,
  onReplay,
}: {
  onExit: () => void;
  onReview: () => void;
  onReplay?: () => void;
}) {
  return (
    <div className="activity-card empty-state practice-empty">
      <CircleCheck size={30} />
      <h2>Đã hết bài mới ở lựa chọn này</h2>
      <p>Chọn một cấp độ hoặc kỹ năng khác, hoặc ôn những câu đã gặp.</p>
      <div className="practice-actions">
        <button className="button button-primary" onClick={onExit}>Chọn bài khác</button>
        {onReplay && <button className="button button-secondary" onClick={onReplay}>Ôn lại bài đã gặp</button>}
        <button className="button button-secondary" onClick={onReview}>Mở Sổ ôn tập</button>
      </div>
    </div>
  );
}

function ClosedExercise({
  activity,
  seen,
  onSeen,
  onSave,
  onExit,
  onReview,
  onNext,
  nextLabel,
  mock = false,
}: {
  activity: Extract<Activity, { type: "mixed" }> | {
    type: "grammar" | "reading" | "listening";
    level: Level;
    replay?: boolean;
  };
  seen: ReadonlySet<string>;
  onSeen: (key: string) => void;
  onSave: (result: Result) => void;
  onExit: () => void;
  onReview: () => void;
  onNext: (replay?: boolean) => void;
  nextLabel: string;
  mock?: boolean;
}) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const theoryId = "theoryId" in activity ? activity.theoryId : undefined;
  const { type, level, replay } = activity;
  const options = { skill: type, level, seen, theoryId };
  const [questions] = useState(() => {
    if (mock) {
      if (type === "grammar") return coreMock(level);
      return type === "reading" ? readingMock() : listeningMock();
    }
    return practiceSet(
      availableQuestions({ ...options, replay }),
      type,
      "size" in activity ? activity.size : 8,
    );
  });
  const title = type === "mixed"
    ? (theoryId ? getKnowledge(theoryId)?.title : "Luyện nhanh Aptis") ?? "Luyện theo chủ điểm"
    : skills.find((skill) => skill.id === type)!.name;
  const score = scoreOf(answers);
  const canContinue = answers.length > 0 && !mock && !replay && availableQuestions(options).length > 0;

  if (!questions.length) {
    const canReplay = availableQuestions({ ...options, replay: true }).length > 0;
    return <EmptyPractice onExit={onExit} onReview={onReview} onReplay={canReplay && !replay ? () => onNext(true) : undefined} />;
  }
  return (
    <div className="activity-card">
      {!answers.length ? (
        <Quiz
          questions={questions}
          guided={!mock}
          showParts={mock}
          onSeen={onSeen}
          onSubmit={(items) => {
            setAnswers(items);
            onSave({
              title,
              score: scoreOf(items),
              total: items.length,
              answers: items,
            });
          }}
        />
      ) : (
        <>
          <ResultPanel
            label={`${score} / ${answers.length} câu đúng`}
            subtitle="Mở từng câu để xem giải thích và lý thuyết. Các câu làm sai được lưu vào Sổ ôn tập."
            answers={answers}
          />
          <div className="end quiz-actions practice-actions">
            <button className="button button-quiet" onClick={onExit}>
              {nextLabel} <ArrowRight size={17} />
            </button>
            {!mock && (
              canContinue ? (
                <button className="button button-primary" onClick={() => onNext()}>
                  Luyện câu mới <ArrowRight size={17} />
                </button>
              ) : (
                <button className="button button-secondary" onClick={onReview}>
                  Mở Sổ ôn tập
                </button>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function AudioPlayback({ blob, ref }: { blob: Blob; ref?: React.Ref<HTMLAudioElement> }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return url ? <audio ref={ref} controls src={url} /> : null;
}

function Recorder({
  audio,
  onAudio,
  onBusy,
}: {
  audio?: Blob;
  onAudio: (audio: Blob) => void;
  onBusy: (busy: boolean) => void;
}) {
  const current = useRef<MediaRecorder | undefined>(undefined);
  const stream = useRef<MediaStream | undefined>(undefined);
  const alive = useRef(true);
  const [status, setStatus] = useState<"idle" | "pending" | "recording" | "processing">("idle");
  const [error, setError] = useState("");
  useEffect(() => onBusy(status !== "idle"), [status, onBusy]);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (current.current?.state === "recording") current.current.stop();
      stream.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);
  async function start() {
    try {
      setError("");
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined")
        throw new Error();
      setStatus("pending");
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        media.getTracks().forEach((track) => track.stop());
        return;
      }
      stream.current = media;
      const recorder = new MediaRecorder(media);
      current.current = recorder;
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onstop = () => {
        media.getTracks().forEach((track) => track.stop());
        if (alive.current) {
          if (chunks.length)
            onAudio(
              new Blob(chunks, { type: recorder.mimeType || chunks[0].type || "audio/webm" }),
            );
          else setError("Không thu được âm thanh. Hãy thử lại.");
          setStatus("idle");
        }
      };
      recorder.onerror = () => {
        media.getTracks().forEach((track) => track.stop());
        if (alive.current) {
          setStatus("idle");
          setError("Phiên ghi âm gặp lỗi. Hãy thử lại.");
        }
      };
      recorder.start();
      setStatus("recording");
    } catch {
      if (!alive.current) return;
      stream.current?.getTracks().forEach((track) => track.stop());
      setStatus("idle");
      setError(
        "Không thể mở micrô. Hãy kiểm tra quyền truy cập trong trình duyệt hoặc dùng ghi chú bên dưới.",
      );
    }
  }
  return (
    <div className="recorder">
      <div className="between">
        <strong>
          <Mic size={19} /> Bản ghi của bạn
        </strong>
        {status === "recording" ? (
          <button
            className="button button-secondary"
            onClick={() => {
              setStatus("processing");
              current.current?.stop();
            }}
          >
            <Square size={15} /> Dừng ghi
          </button>
        ) : (
          <button className="button button-secondary" disabled={status !== "idle"} onClick={start}>
            <Mic size={16} />{" "}
            {status === "pending"
              ? "Đang xin quyền…"
              : status === "processing"
                ? "Đang xử lý…"
                : audio
                  ? "Ghi lại"
                  : "Bắt đầu ghi âm"}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      {status === "recording" && (
        <p className="recording-status">
          <span /> Đang ghi âm…
        </p>
      )}
      {status === "idle" && audio && <AudioPlayback blob={audio} />}
      <p className="metadata">Âm thanh chỉ được lưu trên thiết bị này khi bạn lưu bài.</p>
    </div>
  );
}

function OpenExercise({
  type,
  level,
  onSave,
  onContinue,
  nextLabel,
  tasks,
  diagnostic = false,
  onSkip,
  onSeen,
  mock = false,
  onSpeakingFeedback,
  onWritingFeedback,
}: {
  type: "writing" | "speaking";
  level: Level;
  onSave: (result: Result) => string | void;
  onContinue?: () => void;
  nextLabel: string;
  tasks: OpenTask[];
  diagnostic?: boolean;
  onSkip?: () => void;
  onSeen: (key: string) => void;
  mock?: boolean;
  onSpeakingFeedback?: (attemptId: string, value: SpeakingFeedback) => void;
  onWritingFeedback?: (attemptId: string, value: WritingFeedback) => void;
}) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [responses, setResponses] = useState<string[]>([]);
  const [audio, setAudio] = useState<Blob>();
  const [checked, setChecked] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [audioBusy, setAudioBusy] = useState(false);
  const [attemptId, setAttemptId] = useState<string>();
  const [speakingFeedback, setSpeakingFeedback] = useState<SpeakingFeedback>();
  const [writingFeedback, setWritingFeedback] = useState<WritingFeedback>();
  const speakingPlayer = useRef<HTMLAudioElement>(null);
  const quest = useQuestEffects();
  const current = tasks[index];
  const visibleTask = taskKey(current);
  useEffect(() => onSeen(visibleTask), [visibleTask, onSeen]);
  const guided = !diagnostic && !mock;
  const taskLevel =
    index === 3
      ? type === "writing"
        ? "B2"
        : "C1"
      : type === "speaking" && index === 2
        ? "B2"
        : "B1";
  const task = mock
    ? tagTask(
        current,
        type,
        taskLevel,
        `mock-${type}-${index + 1}`,
        `${type === "writing" ? "Writing" : "Speaking"} · Part ${index + 1}`,
      )
    : current;
  const count = writingWords(text);
  const canSave = task.fields
    ? task.fields.every((_, i) => !!responses[i]?.trim())
    : !!text.trim() || !!audio;
  const responseText = task.fields
    ? task.fields.map((field, i) => `${field.prompt}\n${responses[i] ?? ""}`).join("\n\n")
    : text;
  const written = type === "writing" ? writingSubmission(task, level, text, responses) : undefined;
  const hasNextPart = mock && index < tasks.length - 1;
  const speakingTask = type === "speaking" && audio ? speakingTaskContext(task, level) : undefined;
  const changeTask = (next: number) => {
    setIndex(next);
    setText("");
    setResponses([]);
    setAudio(undefined);
    setChecked([]);
    setSubmitted(false);
    setAudioBusy(false);
    setAttemptId(undefined);
    setSpeakingFeedback(undefined);
    setWritingFeedback(undefined);
  };
  return (
    <div className="activity-card open-exercise">
      {quest.active && <QuestCheckpoint
        label={type === "writing" ? "Nhiệm vụ viết" : "Nhiệm vụ nói"}
        detail={submitted ? "Đã ghi nhận bài" : `Phần ${index + 1}/${tasks.length}`}
        cue={quest.cue} animate={quest.animate} />}
      {mock && (
        <span className="eyebrow">
          PHẦN {index + 1}/{tasks.length}
        </span>
      )}
      <div className="between task-title">
        <h2 lang="en">{task.title}</h2>
        <span className="tag">
          <Clock3 size={15} /> {task.limit}
        </span>
      </div>
      {task.images && (
        <div className={`speaking-pictures ${task.images.length === 1 ? "picture-single" : ""}`}>
          {task.images.map((image, i) => (
            <figure key={image.path}>
              <img src={`${import.meta.env.BASE_URL}${image.path}`} alt={image.alt} />
              {task.images!.length > 1 && <figcaption>Hình {String.fromCharCode(65 + i)}</figcaption>}
            </figure>
          ))}
        </div>
      )}
      {!task.images && task.title === "Describe the picture" && (
        <img
          className="speaking-image"
          src={deskImage}
          alt="Bàn gỗ có sách mở và tách xanh bên cửa sổ nhìn ra đồi."
        />
      )}
      <p lang="en" className="task-prompt">
        {task.prompt}
      </p>
      {guided && (
        <TheoryLink
          key={visibleTask}
          id={task.meta?.linkedTheoryId ?? strategies[type]}
          label="Trợ giúp"
          hint={task.guide}
        />
      )}
      {mock && type === "speaking" && !submitted && <SpeakingTimer key={index} part={index} />}
      {diagnostic && (
        <p className="assessment-note">
          <strong>Tham chiếu {level}:</strong> {descriptors[type][level]}
        </p>
      )}
      {guided && (
        <details className="transcript">
          <summary>
            <Sparkles size={17} /> Dàn ý và cụm từ gợi ý
          </summary>
          <p>{task.guide}</p>
          <ul lang="en">
            {task.phrases.map((phrase) => (
              <li key={phrase}>{phrase}</li>
            ))}
          </ul>
        </details>
      )}
      {type === "speaking" && !submitted && (
        <>
          <Recorder key={task.title} audio={audio} onAudio={setAudio} onBusy={setAudioBusy} />
          {diagnostic && !audio && (
            <p className="metadata">
              Nếu chỉ viết ghi chú, báo cáo sẽ ghi «Chưa có bản nói», không ghi nhận tự đánh giá
              phát âm.
            </p>
          )}
        </>
      )}
      {type === "speaking" && submitted && audio && <AudioPlayback blob={audio} ref={speakingPlayer} />}
      {task.fields ? (
        <div className="writing-fields">
          {task.fields.map((field, i) => {
            const value = responses[i] ?? "";
            const words = writingWords(value);
            return (
              <div key={field.prompt}>
                <label className="field-label" htmlFor={`response-${i}`} lang="en">
                  {field.prompt}
                </label>
                <textarea
                  id={`response-${i}`}
                  readOnly={submitted}
                  rows={field.max <= 5 ? 2 : field.max > 80 ? 6 : 3}
                  aria-describedby={`count-${i}`}
                  placeholder="Write in English…"
                  maxLength={6000}
                  value={value}
                  onChange={(event) =>
                    setResponses(
                      tasks[index].fields!.map((_, row) =>
                        row === i ? event.target.value : (responses[row] ?? ""),
                      ),
                    )
                  }
                />
                <span
                  id={`count-${i}`}
                  className={`metadata word-count${words && (words < field.min || words > field.max) ? " writing-warning" : ""}`}
                >
                  {words} từ · gợi ý {field.min}–{field.max} từ
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <label className="field-label" htmlFor="response">
            {type === "writing" ? "Bài viết của bạn" : "Ghi chú câu trả lời (tùy chọn)"}
          </label>
          <textarea
            id="response"
            readOnly={submitted}
            rows={type === "writing" ? 7 : 4}
            maxLength={type === "writing" ? 6000 : undefined}
            placeholder="Write in English…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <span className="metadata word-count">{count} từ</span>
        </>
      )}
      <fieldset className="rubric">
        <legend>Tự đánh giá · chỉ đánh dấu tiêu chí bạn đã kiểm tra</legend>
        {rubrics[type].map(([key, label]) => (
          <label key={key}>
            <input
              type="checkbox"
              disabled={submitted}
              checked={checked.includes(key)}
              onChange={(event) =>
                setChecked(
                  event.target.checked ? [...checked, key] : checked.filter((item) => item !== key),
                )
              }
            />
            <span>
              <strong>{key}</strong>
              <small>{label}</small>
            </span>
          </label>
        ))}
      </fieldset>
      {submitted ? (
        <>
          <div className="success-note">
            <Check size={18} />{" "}
            {diagnostic
              ? "Đã ghi nhận phần này. Báo cáo sẽ được lưu khi hoàn thành bài."
              : "Đã lưu bài và checklist tự đánh giá trên thiết bị."}
          </div>
          {audio && speakingTask && attemptId && !mock && !diagnostic && onSpeakingFeedback && (
            <SpeakingAssessment
              audio={audio}
              player={speakingPlayer}
              task={speakingTask}
              report={speakingFeedback}
              onReport={(report) => {
                setSpeakingFeedback(report);
                onSpeakingFeedback(attemptId, report);
              }}
            />
          )}
          {written && isWritingSubmission(written) && attemptId && !mock && !diagnostic && onWritingFeedback && (
            <WritingAssessment submission={written} report={writingFeedback} onReport={(report) => {
              setWritingFeedback(report);
              onWritingFeedback(attemptId, report);
            }} />
          )}
          {written && (mock || diagnostic) && (
            <p className="metadata">Sau khi hoàn thành, mở bài trong Báo cáo &amp; dữ liệu để chấm Writing.</p>
          )}
          {audio && (mock || diagnostic) && (
            <p className="metadata">Sau khi hoàn thành, mở bản thu trong Báo cáo &amp; dữ liệu để chấm Speaking.</p>
          )}
          {mock && <TheoryLink id={task.meta?.linkedTheoryId ?? strategies[type]} />}
          <details open className="transcript">
            <summary>
              <BookOpen size={16} /> Bài mẫu đối chiếu
            </summary>
            <p lang="en">{task.sample}</p>
          </details>
          {(onContinue || mock) && (
            <div className="end">
              <button
                className="button button-primary"
                onClick={() => {
                  if (hasNextPart) {
                    quest.fire("portal");
                    changeTask(index + 1);
                    window.scrollTo(0, 0);
                  } else onContinue?.();
                }}
              >
                {hasNextPart ? "Sang phần tiếp theo" : nextLabel} <ArrowRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="end">
          {onSkip && (
            <button
              className="button button-quiet"
              disabled={audioBusy}
              onClick={() => {
                if (
                  !canSave ||
                  window.confirm("Bỏ qua phần này và không lưu câu trả lời hiện tại?")
                )
                  onSkip();
              }}
            >
              Bỏ qua phần này
            </button>
          )}
          <button
            className="button button-primary"
            disabled={!canSave || audioBusy}
            onClick={() => {
              const saved = onSave({
                title: task.title,
                text: responseText || undefined,
                checklist: checked,
                audio,
                taskMeta: task.meta,
                speakingTask,
                writingSubmission: isWritingSubmission(written) ? written : undefined,
              });
              setAttemptId(saved || undefined);
              setSubmitted(true);
              quest.fire("collect");
            }}
          >
            {diagnostic ? "Ghi nhận và xem mẫu" : "Lưu bài và xem mẫu"} <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

function DiagnosticExercise({
  target,
  onSave,
  onReport,
  seen,
  onSeen,
}: {
  target: Level;
  onSave: (result: Result) => void;
  onReport: () => void;
  seen: ReadonlySet<string>;
  onSeen: (key: string) => void;
}) {
  const [prior] = useState(seen);
  const [level, setLevel] = useState(target);
  const [variant, setVariant] = useState<"quick" | "full">("quick");
  const [selfLevels, setSelfLevels] = useState<Partial<Record<"writing" | "speaking", Level>>>({});
  const [stage, setStage] = useState(-1);
  const [objective, setObjective] = useState<Diagnostic["objective"]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [productive, setProductive] = useState<ProductiveResult[]>([]);
  const [audio, setAudio] = useState<Blob>();
  const [report, setReport] = useState<Diagnostic>();
  const steps = ["Ngữ pháp & Từ vựng", "Đọc", "Nghe", "Viết", "Nói"];
  const objectiveSkill = objectiveSkills[stage];
  const mode = stage === 3 ? "writing" : "speaking";
  const task = (mode === "writing" ? writingBank : speakingBank)[level];
  function move(next: number) {
    setStage(next);
    window.scrollTo(0, 0);
  }
  function recordProductive(result?: Result) {
    const hasRecording = mode === "speaking" && !!result?.audio;
    return {
      skill: mode,
      level,
      task: task.title,
      evidence: result
        ? mode === "writing"
          ? "written"
          : hasRecording
            ? "recorded"
            : "notes"
        : "skipped",
      checklist: result && (mode === "writing" || hasRecording) ? (result.checklist ?? []) : [],
      text: result?.text,
      selfLevel: selfLevels[mode],
    } satisfies ProductiveResult;
  }
  function finish(items: ProductiveResult[], recording = audio) {
    const diagnostic: Diagnostic = { version: 1, mode: variant, objective, productive: items };
    setReport(diagnostic);
    const written = items.find((item) => item.skill === "writing" && item.evidence === "written");
    const submission = written?.text ? writingSubmission(writingBank[written.level], written.level, written.text) : undefined;
    onSave({
      writingSubmission: isWritingSubmission(submission) ? submission : undefined,
      title: variant === "quick" ? "Chẩn đoán nhanh" : "Chẩn đoán đầy đủ",
      diagnostic,
      answers,
      audio: recording,
      speakingTask: recording ? speakingTaskContext(speakingBank[level], level) : undefined,
    });
    window.scrollTo(0, 0);
  }
  if (report)
    return (
      <div className="activity-card">
        <AssessmentReport report={report} compact />
        <details className="transcript">
          <summary>
            <BookOpen size={16} /> Xem đáp án và giải thích ({answers.length} câu)
          </summary>
          <AnswerSummary answers={answers} />
        </details>
        <div className="end">
          <button className="button button-primary" onClick={onReport}>
            Xem trong Báo cáo & dữ liệu <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  if (stage < 0) {
    const familiar = objectiveSkills.flatMap((skill) => assessmentQuestions(skill, variant))
      .filter((question) => prior.has(questionKey(question))).length;
    return (
      <div className="activity-card assessment-intro">
        <div className="placement-note">
          <CircleHelp size={20} />
          <div>
            <strong>Bài chẩn đoán thực hành, không phải kỳ thi chính thức.</strong>
            <p>
              Bộ đề dùng riêng cho đánh giá. Viết và Nói tự đánh giá và có thể bỏ qua.
              {familiar > 0 && ` Bạn đã gặp ${familiar} câu trong lựa chọn này.`}
            </p>
          </div>
        </div>
        <fieldset className="settings-field">
          <legend>Độ dài bài đánh giá</legend>
          <div className="settings-options diagnostic-options">
            <button
              className={variant === "quick" ? "setting-selected" : ""}
              aria-pressed={variant === "quick"}
              onClick={() => setVariant("quick")}
            >
              <strong>Đánh giá nhanh</strong>
              <span>27 câu · khoảng 12–18 phút phần trắc nghiệm</span>
            </button>
            <button
              className={variant === "full" ? "setting-selected" : ""}
              aria-pressed={variant === "full"}
              onClick={() => setVariant("full")}
            >
              <strong>Đánh giá đầy đủ</strong>
              <span>54 câu · nhiều bằng chứng hơn theo nhóm</span>
            </button>
          </div>
        </fieldset>
        <div className="assessment-intro-steps">
          {steps.map((step, i) => (
            <div key={step}>
              <span>{i + 1}</span>
              <strong>{step}</strong>
              <small>
                {i < 3 ? (variant === "quick" ? "9 câu" : "18 câu") : "1 đề · Tự đánh giá"}
              </small>
            </div>
          ))}
        </div>
        <fieldset className="settings-field">
          <legend>Mức đề Viết và Nói</legend>
          <div className="settings-options">
            {levels.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={level === item}
                className={level === item ? "setting-selected" : ""}
                onClick={() => setLevel(item)}
              >
                <strong>{item}</strong>
              </button>
            ))}
          </div>
        </fieldset>
        <details className="transcript">
          <summary>
            <BookOpen size={16} /> Tự chọn mô tả Nói/Viết gần nhất (không bắt buộc)
          </summary>
          <div className="self-level-grid">
            {(["writing", "speaking"] as const).map((skill) => (
              <label key={skill}>
                <strong>{skill === "writing" ? "Viết" : "Nói"}</strong>
                <select
                  value={selfLevels[skill] ?? ""}
                  onChange={(event) => {
                    const value = levels.find((item) => item === event.target.value);
                    setSelfLevels({ ...selfLevels, [skill]: value });
                  }}
                >
                  <option value="">Chưa tự đánh giá</option>
                  {levels.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                {selfLevels[skill] && <small>{descriptors[skill][selfLevels[skill]!]}</small>}
              </label>
            ))}
          </div>
          <p className="metadata">Tự nhận định không ảnh hưởng đến kết quả trắc nghiệm.</p>
        </details>
        <AssessmentSources />
        <div className="between assessment-start">
          <span className="metadata">Không giới hạn giờ. Báo cáo được lưu khi hoàn thành.</span>
          <button className="button button-primary" onClick={() => move(0)}>
            Bắt đầu <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  }
  return (
    <>
      <div className="assessment-stage between">
        <span className="eyebrow">
          PHẦN {stage + 1}/{steps.length}
        </span>
        <strong>{steps[stage]}</strong>
      </div>
      {objectiveSkill ? (
        <div className="activity-card">
          <Quiz
            key={objectiveSkill}
            questions={assessmentQuestions(objectiveSkill, variant)}
            onSeen={onSeen}
            finishLabel="Hoàn thành phần"
            onSubmit={(items) => {
              setAnswers([...answers, ...items]);
              setObjective([...objective, summarizeObjective(objectiveSkill, items, variant)]);
              move(stage + 1);
            }}
          />
        </div>
      ) : (
        <OpenExercise
          key={mode}
          type={mode}
          level={level}
          tasks={[task]}
          diagnostic
          onSeen={onSeen}
          nextLabel={mode === "writing" ? "Sang phần Nói" : "Xem báo cáo"}
          onSave={(result) => {
            setProductive([...productive, recordProductive(result)]);
            if (result.audio) setAudio(result.audio);
          }}
          onSkip={() => {
            const items = [...productive, recordProductive()];
            if (mode === "writing") {
              setProductive(items);
              move(4);
            } else finish(items);
          }}
          onContinue={() => (mode === "writing" ? move(4) : finish(productive))}
        />
      )}
    </>
  );
}

function Elapsed({ start }: { start: number }) {
  const [seconds, setSeconds] = useState(() => Math.floor((Date.now() - start) / 1000));
  useEffect(() => {
    const id = window.setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [start]);
  return (
    <span className="tag timer-tag">
      <Timer size={15} /> {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </span>
  );
}

export default function Study({
  activity,
  target,
  mockIndex,
  onContinue,
  onSave,
  onExit,
  onBreak,
  focus,
  onFocus,
  onReport,
  seen,
  onSeen,
  onNextPractice,
  onReview,
  gameMode,
  motion,
  onSpeakingFeedback,
  onWritingFeedback,
}: {
  activity: Activity;
  target: Level;
  mockIndex?: number;
  onContinue: () => void;
  onSave: (result: Result, seconds: number) => string | void;
  onExit: () => void;
  onBreak: () => void;
  focus: boolean;
  onFocus: () => void;
  onReport: () => void;
  seen: ReadonlySet<string>;
  onSeen: (key: string) => void;
  onNextPractice: (replay?: boolean) => void;
  onReview: () => void;
  gameMode: boolean;
  motion: boolean;
  onSpeakingFeedback: (attemptId: string, value: SpeakingFeedback) => void;
  onWritingFeedback: (attemptId: string, value: WritingFeedback) => void;
}) {
  useEffect(() => {
    if (gameMode && motion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) warmQuestEffects();
  }, [gameMode, motion]);
  const [start] = useState(Date.now);
  const savedAt = useRef(start);
  const [showClock, setShowClock] = useState(false);
  const isDaily = activity.type === "daily";
  const isPlacement = activity.type === "placement";
  const mock = "format" in activity && activity.format === "mock";
  const [tasks] = useState(() => {
    if (activity.type !== "writing" && activity.type !== "speaking") return [];
    if (mock) return activity.type === "writing" ? mockWriting : mockSpeaking;
    return availableTasks(activity.type, activity.level, seen, activity.replay).slice(0, 1);
  });
  const title = isDaily
    ? lessons[activity.day].title
    : isPlacement
      ? "Đánh giá theo kỹ năng"
      : activity.type === "mixed"
        ? (activity.theoryId ? getKnowledge(activity.theoryId)?.title : "Luyện nhanh Aptis") ?? "Luyện theo chủ điểm"
        : skills.find((skill) => skill.id === activity.type)!.name;
  const context = isDaily
    ? `NGÀY ${String(activity.day + 1).padStart(2, "0")} · HỌC HẰNG NGÀY`
    : isPlacement
      ? "THAM CHIẾU APTIS ESOL & CEFR"
      : mock
        ? `MÔ PHỎNG GENERAL · ${exampleMinutes[activity.type as Skill]} PHÚT THAM CHIẾU`
        : `${activity.replay ? "ÔN LẠI" : activity.type === "mixed" ? "LUYỆN CÂU MỚI" : "LUYỆN SECTION"} · ${activity.level}`;
  const nextLabel =
    mockIndex === undefined
      ? activity.type === "mixed" ? "Kết thúc phiên" : "Về Luyện Section"
      : mockIndex === skills.length - 1
        ? "Hoàn thành phiên luyện"
        : "Kỹ năng tiếp theo";
  function save(result: Result) {
    const now = Date.now();
    const id = onSave(result, Math.max(0, Math.round((now - savedAt.current) / 1000)));
    savedAt.current = now;
    return id;
  }
  function openPractice(skill: "writing" | "speaking", level: Level, replay?: boolean) {
    if (!tasks.length) {
      const hasPastTasks = availableTasks(skill, level, seen, true).length > 0;
      return <EmptyPractice onExit={onExit} onReview={onReview}
        onReplay={hasPastTasks && !replay ? () => onNextPractice(true) : undefined} />;
    }
    const continueExercise = mock
      ? mockIndex === undefined ? onExit : onContinue
      : replay ? undefined : () => onNextPractice();
    return (
      <OpenExercise
        type={skill}
        level={level}
        tasks={tasks}
        onSeen={onSeen}
        onSave={save}
        onContinue={continueExercise}
        nextLabel={mock ? nextLabel : "Luyện đề mới"}
        mock={mock}
        onSpeakingFeedback={onSpeakingFeedback}
        onWritingFeedback={onWritingFeedback}
      />
    );
  }
  const page = (
    <div className="study-page">
      <div className="between study-tools">
        <button className="button button-quiet" onClick={onExit}>
          <ArrowLeft size={17} /> Quay lại
        </button>
        <div className="study-tool-actions">
          {showClock && <Elapsed start={start} />}
          <button
            className="icon-button"
            title={showClock ? "Ẩn thời gian" : "Hiện thời gian"}
            aria-label={showClock ? "Ẩn thời gian" : "Hiện thời gian"}
            aria-pressed={showClock}
            onClick={() => setShowClock(!showClock)}
          >
            <Timer size={18} />
          </button>
          <button
            className="icon-button"
            title={focus ? "Thoát tập trung" : "Chế độ tập trung"}
            aria-label={focus ? "Thoát tập trung" : "Chế độ tập trung"}
            aria-pressed={focus}
            onClick={onFocus}
          >
            {focus ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button
            className="icon-button break-button"
            title="Nghỉ 60 giây"
            aria-label="Nghỉ 60 giây"
            onClick={onBreak}
          >
            <Leaf size={18} />
          </button>
        </div>
      </div>
      <header className="page-heading study-heading">
        {gameMode && <span className="game-avatar game-study-avatar" aria-hidden="true" />}
        <span className="eyebrow">{context}</span>
        <h1>{title}</h1>
        {mock && (
          <p>
            {mockIndex !== undefined ? `Mục ${mockIndex + 1}/${skills.length} · ` : ""}Bài mẫu,
            không tự nộp khi quá thời gian.
          </p>
        )}
      </header>
      {isDaily ? (
        <Daily day={activity.day} target={target} onSave={save} onBreak={onBreak} onExit={onExit}
          seen={seen} replay={!!activity.replay} onSeen={onSeen} />
      ) : isPlacement ? (
        <DiagnosticExercise target={target} onSave={save} onReport={onReport} seen={seen} onSeen={onSeen} />
      ) : activity.type === "writing" || activity.type === "speaking" ? (
        openPractice(activity.type, activity.level, activity.replay)
      ) : (
        <ClosedExercise
          activity={activity.type === "mixed" ? activity : { type: activity.type, level: activity.level, replay: activity.replay }}
          seen={seen}
          onSeen={onSeen}
          onSave={save}
          onExit={mockIndex === undefined ? onExit : onContinue}
          onReview={onReview}
          onNext={onNextPractice}
          nextLabel={nextLabel}
          mock={mock}
        />
      )}
    </div>
  );
  return <StudyGameContext.Provider value={{ active: gameMode, motion }}>{page}</StudyGameContext.Provider>;
}

export { AnswerSummary };
