import { ArrowLeft, ArrowRight, Clock3, Flag, Headphones, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Answer } from "./assessment";
import { skills, type Level, type Skill } from "./content";
import ExamSpeaking from "./ExamSpeaking";
import { questionKey } from "./learning-history";
import ReorderPieces from "./ReorderPieces";
import {
  examMinutes,
  examObjectiveGroups,
  examWriting,
  type ExamGroup,
  type ObjectiveExamSkill,
} from "./strict-exam-bank";
import { AnswerSummary, type Result } from "./Study";
import { isWritingSubmission, writingWords } from "./writing-feedback";
import { writingSubmission } from "./writing-task";
import "./aptis-exam.css";

type Save = (result: Result, seconds: number) => string | void;
type Exit = () => void;
const timestamp = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function ExamClock({ deadline, onTime }: { deadline: number; onTime: () => void }) {
  const [time, setTime] = useState(Date.now);
  const submit = useRef(onTime);
  submit.current = onTime;
  useEffect(() => {
    function tick() {
      const now = Date.now();
      setTime(now);
      if (now >= deadline) submit.current();
    }
    tick();
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);
  return (
    <span className="exam-clock" role="timer" aria-label="Thời gian còn lại">
      <Clock3 size={16} aria-hidden="true" />{" "}
      {timestamp(Math.max(0, Math.ceil((deadline - time) / 1000)))}
    </span>
  );
}

function ExamRecordings({
  ids,
  used,
  onUse,
}: {
  ids: string[];
  used: Record<string, number>;
  onUse: (id: string) => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const pending = useRef(false);
  const [active, setActive] = useState<string>();
  const [error, setError] = useState("");
  useEffect(() => {
    const player = audio.current;
    return () => {
      player?.pause();
      player?.removeAttribute("src");
      player?.load();
    };
  }, []);
  async function start(id: string) {
    const player = audio.current;
    if (!player || active || pending.current || (used[id] ?? 0) >= 2) return;
    pending.current = true;
    setActive(id);
    setError("");
    player.src = `${import.meta.env.BASE_URL}audio/${id}.mp3`;
    player.defaultPlaybackRate = 1;
    player.playbackRate = 1;
    try {
      await player.play();
      onUse(id);
    } catch {
      setActive(undefined);
      setError("Chưa phát được audio. Bạn có thể thử lại.");
    } finally {
      pending.current = false;
    }
  }

  return (
    <div className="exam-recordings">
      <audio
        ref={audio}
        preload="none"
        onEnded={() => setActive(undefined)}
        onError={() => setActive(undefined)}
      />
      {ids.map((id, index) => (
        <button
          type="button"
          key={id}
          className="button button-secondary"
          disabled={!!active || (used[id] ?? 0) >= 2}
          onClick={() => void start(id)}
        >
          {active === id ? <Headphones size={15} /> : <Play size={15} />}
          {active === id
            ? "Đang phát"
            : ids.length > 1
              ? `Nghe người ${index + 1}`
              : "Phát đoạn nghe"}
          <span className="metadata">· {2 - (used[id] ?? 0)} lượt còn lại</span>
        </button>
      ))}
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const totalQuestions = (groups: ExamGroup[]) =>
  groups.reduce((total, group) => total + group.questions.length, 0);

function ObjectiveExam({
  skill,
  start,
  onSave,
  onSeen,
  onContinue,
  finishLabel,
}: {
  skill: ObjectiveExamSkill;
  start: number;
  onSave: Save;
  onSeen: (key: string) => void;
  onContinue: Exit;
  finishLabel: string;
}) {
  const groups = examObjectiveGroups[skill];
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState<number[]>([]);
  const [used, setUsed] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Answer[]>();
  const [expired, setExpired] = useState(false);
  const submitted = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const group = groups[index];
  const deadline = start + examMinutes[skill] * 60_000;
  const count = Object.values(choices).filter((choice) => choice >= 0).length;
  const total = totalQuestions(groups);
  const recordings = [
    ...new Set(group.questions.flatMap((question) => (question.audioId ? [question.audioId] : []))),
  ];

  useEffect(() => {
    if (!result) group.questions.forEach((question) => onSeen(questionKey(question)));
  }, [group, result, onSeen]);

  function go(next: number) {
    setIndex(next);
    heading.current?.focus();
    window.scrollTo(0, 0);
  }
  function finish(timeUp: boolean) {
    if (submitted.current) return;
    if (
      !timeUp &&
      count !== total &&
      !window.confirm(`Còn ${total - count} câu chưa trả lời. Nộp bài?`)
    )
      return;
    submitted.current = true;
    const answers = groups.flatMap(({ questions }) =>
      questions.map((question) => ({
        question,
        selected: choices[questionKey(question)] ?? -1,
      })),
    );
    const score = answers.filter(({ question, selected }) => selected === question.correct).length;
    setExpired(timeUp);
    setResult(answers);
    onSave(
      {
        title: `Thi tính giờ · ${skills.find((item) => item.id === skill)?.name}`,
        answers,
        score,
        total,
      },
      Math.min(examMinutes[skill] * 60, Math.round((Date.now() - start) / 1000)),
    );
  }
  if (result) {
    const score = result.filter(({ question, selected }) => selected === question.correct).length;
    return (
      <section className="activity-card exam-result">
        <h2>{expired ? "Hết giờ · Đã nộp bài" : "Đã nộp bài"}</h2>
        <p>
          <strong>
            {score}/{total} câu đúng
          </strong>{" "}
          · {result.filter(({ selected }) => selected < 0).length} bỏ trống
        </p>
        <p className="metadata">Số câu đúng trong đề luyện Bloom.</p>
        <details className="transcript">
          <summary>Xem bài làm và giải thích</summary>
          <AnswerSummary answers={result} />
        </details>
        <button type="button" className="button button-primary" onClick={onContinue}>
          {finishLabel}
        </button>
      </section>
    );
  }
  return (
    <section className="activity-card exam-task">
      <div className="between exam-toolbar">
        <ExamClock deadline={deadline} onTime={() => finish(true)} />
        <span className="metadata">
          Đã trả lời {count}/{total}
        </span>
        <button
          type="button"
          className="text-button"
          aria-pressed={flags.includes(index)}
          onClick={() =>
            setFlags((items) =>
              items.includes(index) ? items.filter((item) => item !== index) : [...items, index],
            )
          }
        >
          <Flag size={15} /> {flags.includes(index) ? "Đã đánh dấu" : "Đánh dấu"}
        </button>
      </div>
      <label className="exam-navigation">
        <span>Chuyển nhóm bài</span>
        <select value={index} onChange={(event) => go(Number(event.target.value))}>
          {groups.map((entry, i) => (
            <option key={i} value={i}>
              {i + 1}. {entry.title}
              {flags.includes(i) ? " · Đánh dấu" : ""}
              {entry.questions.every((question) => (choices[questionKey(question)] ?? -1) >= 0)
                ? " · Đã trả lời"
                : ""}
            </option>
          ))}
        </select>
      </label>
      <h2 ref={heading} tabIndex={-1}>
        {group.title}
      </h2>
      <p lang="en" className="metadata">
        {group.instruction}
      </p>
      {group.source && (
        <div lang="en" className="reading-text exam-source">
          {group.source}
        </div>
      )}
      {recordings.length > 0 && (
        <ExamRecordings
          key={index}
          ids={recordings}
          used={used}
          onUse={(id) => setUsed((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }))}
        />
      )}
      {group.type === "order" ? (
        <ReorderPieces
          key={index}
          pieces={group.questions[0].choices}
          order={group.questions
            .map((question) => choices[questionKey(question)] ?? -1)
            .filter((choice) => choice >= 0)}
          onChange={(order) =>
            setChoices((current) => ({
              ...current,
              ...Object.fromEntries(
                group.questions.map((question, i) => [questionKey(question), order[i] ?? -1]),
              ),
            }))
          }
        />
      ) : (
        <div className="exam-questions">
          {group.questions.map((question) => {
            const key = questionKey(question);
            const blocked =
              group.type === "match"
                ? group.questions
                    .filter((other) => other !== question)
                    .map((other) => choices[questionKey(other)])
                : [];
            return (
              <label key={key}>
                <strong lang="en">{question.prompt}</strong>
                <select
                  lang="en"
                  value={choices[key] ?? -1}
                  onChange={(event) => {
                    const answer = Number(event.currentTarget.value);
                    setChoices((current) => ({ ...current, [key]: answer }));
                  }}
                >
                  <option value={-1}>— Select an answer —</option>
                  {question.choices.map((option, i) => (
                    <option key={option} value={i} disabled={blocked.includes(i)}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      )}
      <div className="between exam-nav-actions">
        <button
          type="button"
          className="button button-secondary"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <ArrowLeft size={16} /> Nhóm trước
        </button>
        {index < groups.length - 1 && (
          <button type="button" className="button button-secondary" onClick={() => go(index + 1)}>
            Nhóm tiếp <ArrowRight size={16} />
          </button>
        )}
        <button type="button" className="button button-primary" onClick={() => finish(false)}>
          Nộp bài
        </button>
      </div>
    </section>
  );
}

function WritingExam({
  level,
  start,
  onSave,
  onContinue,
  finishLabel,
}: {
  level: Level;
  start: number;
  onSave: Save;
  onContinue: Exit;
  finishLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[][]>(() =>
    examWriting.map((task) => task.fields!.map(() => "")),
  );
  const [result, setResult] = useState<{ expired: boolean; answered: number }>();
  const submitted = useRef(false);
  const elapsed = useRef({ since: start, byPart: examWriting.map(() => 0) });
  const deadline = start + examMinutes.writing * 60_000;
  const task = examWriting[index];
  const blank = answers.flat().filter((answer) => !answer.trim()).length;
  function track() {
    const now = Math.min(Date.now(), deadline);
    elapsed.current.byPart[index] += Math.max(0, now - elapsed.current.since);
    elapsed.current.since = now;
  }
  function move(next: number) {
    track();
    setIndex(next);
    window.scrollTo(0, 0);
  }
  function finish(expired: boolean) {
    if (submitted.current) return;
    if (!expired && blank && !window.confirm(`Còn ${blank} ô trống. Nộp bài Writing?`)) return;
    submitted.current = true;
    track();
    examWriting.forEach((part, n) => {
      const writing = writingSubmission(part, level, "", answers[n]);
      const hasText = isWritingSubmission(writing);
      onSave(
        {
          title: `Thi tính giờ · Writing · ${part.title}`,
          text: hasText
            ? writing.parts.map(({ prompt, answer }) => `${prompt}\n${answer || "—"}`).join("\n\n")
            : undefined,
          writingSubmission: hasText ? writing : undefined,
        },
        Math.round(elapsed.current.byPart[n] / 1000),
      );
    });
    setResult({ expired, answered: answers.flat().length - blank });
  }
  if (result)
    return (
      <section className="activity-card exam-result">
        <h2>{result.expired ? "Hết giờ · Đã nộp Writing" : "Đã nộp Writing"}</h2>
        <p>
          Bạn đã trả lời {result.answered}/{answers.flat().length} ô. Mở các phần có bài viết trong
          Báo cáo &amp; dữ liệu để chấm Gemini.
        </p>
        <button type="button" className="button button-primary" onClick={onContinue}>
          {finishLabel}
        </button>
      </section>
    );
  return (
    <section className="activity-card exam-task open-exercise">
      <div className="between exam-toolbar">
        <ExamClock deadline={deadline} onTime={() => finish(true)} />
        <span className="metadata">{blank} ô chưa trả lời</span>
      </div>
      <div className="chips" aria-label="Các phần Writing">
        {examWriting.map((item, i) => (
          <button
            type="button"
            key={item.title}
            className={i === index ? "chip-active" : ""}
            aria-pressed={i === index}
            onClick={() => move(i)}
          >
            Part {i + 1}
          </button>
        ))}
      </div>
      <h2 lang="en">{task.title}</h2>
      <p className="task-prompt" lang="en">
        {task.prompt}
      </p>
      <div className="writing-fields">
        {task.fields!.map(({ prompt, min, max }, i) => {
          const words = writingWords(answers[index][i]);
          return (
            <label key={`${index}/${i}`}>
              <span className="field-label" lang="en">
                {prompt}
              </span>
              <textarea
                value={answers[index][i]}
                rows={max <= 5 ? 2 : max > 80 ? 7 : 4}
                maxLength={6000}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setAnswers((current) =>
                    current.map((part, n) =>
                      n === index ? part.map((answer, j) => (j === i ? value : answer)) : part,
                    ),
                  );
                }}
              />
              <small className={`metadata${words > max ? " writing-warning" : ""}`}>
                {words} từ · Gợi ý {min}–{max}
              </small>
            </label>
          );
        })}
      </div>
      <div className="between exam-nav-actions">
        {index < examWriting.length - 1 && (
          <button type="button" className="button button-secondary" onClick={() => move(index + 1)}>
            Phần tiếp theo <ArrowRight size={16} />
          </button>
        )}
        <button type="button" className="button button-primary" onClick={() => finish(false)}>
          Nộp Writing
        </button>
      </div>
    </section>
  );
}

export default function AptisExam({
  skill,
  level,
  position,
  onSave,
  onContinue,
  onExit,
  onSeen,
}: {
  skill: Skill;
  level: Level;
  position?: number;
  onSave: Save;
  onContinue: Exit;
  onExit: Exit;
  onSeen: (key: string) => void;
}) {
  const [start, setStart] = useState<number>();
  const finishLabel =
    position === undefined || position === skills.length - 1
      ? "Kết thúc"
      : "Sang hợp phần tiếp theo";
  const title = skills.find((item) => item.id === skill)?.name;
  return (
    <div className="study-page exam-page" data-game-quiet="">
      <header className="page-heading">
        <span className="eyebrow">
          THI TÍNH GIỜ · APTIS ESOL GENERAL{position === undefined ? "" : ` · ${position + 1}/5`}
        </span>
        <h1>{title}</h1>
      </header>
      {skill === "speaking" ? (
        <ExamSpeaking
          level={level}
          onSave={onSave}
          onContinue={onContinue}
          finishLabel={finishLabel}
          onExit={onExit}
        />
      ) : start === undefined ? (
        <section className="activity-card exam-intro">
          <h2>{examMinutes[skill]} phút</h2>
          <p>Đồng hồ bắt đầu khi bạn bấm nút bên dưới. Bloom tự nộp bài đang làm khi hết giờ.</p>
          {skill === "listening" && (
            <p>
              Mỗi đoạn nghe phát tối đa hai lần ở tốc độ gốc. Ngữ liệu do Bloom biên soạn và dùng
              giọng tổng hợp.
            </p>
          )}
          <p className="metadata">
            Hãy giữ trang này mở đến khi nộp bài. Đáp án và giải thích hiện sau khi nộp.
          </p>
          <div className="between">
            <button type="button" className="button button-secondary" onClick={onExit}>
              <ArrowLeft size={16} /> Quay lại
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={() => setStart(Date.now())}
            >
              Bắt đầu thi <ArrowRight size={16} />
            </button>
          </div>
        </section>
      ) : skill === "writing" ? (
        <WritingExam
          start={start}
          level={level}
          onSave={onSave}
          onContinue={onContinue}
          finishLabel={finishLabel}
        />
      ) : (
        <ObjectiveExam
          skill={skill}
          start={start}
          onSave={onSave}
          onSeen={onSeen}
          onContinue={onContinue}
          finishLabel={finishLabel}
        />
      )}
    </div>
  );
}
