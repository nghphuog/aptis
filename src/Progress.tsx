import ExamReadiness from "./ExamReadiness";
import AnswerFeedback from "./AnswerFeedback";
import {
  ArrowRight,
  BookMarked,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Database,
  Download,
  Flame,
  Leaf,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { lessons, levels, skills, type Level, type Skill } from "./content";
import { AnswerSummary, AudioPlayback, ListeningPlayer } from "./Study";
import AssessmentReport from "./AssessmentReport";
import SkillInsights from "./SkillInsights";
import { TheoryLink } from "./Knowledge";
import { questionTheory } from "./knowledge-data";
import SpeakingAssessment from "./SpeakingAssessment";
import WritingAssessment from "./WritingAssessment";
import { savedWritingSubmission } from "./writing-task";
import { isWritingSubmission, writingTotal, type WritingFeedback, type WritingRevision } from "./writing-feedback";
import { savedSpeakingTask } from "./speaking-task";
import { speakingTotal, type SpeakingFeedback } from "./speaking-feedback";
import {
  dayKey,
  offsetDay,
  streak,
  type Progress as LearningProgress,
  type Attempt,
  type ReviewItem,
} from "./storage";
import { IconBox, skillIcons } from "./ui";

const reviewIntervals = [1, 3, 7, 14];

function Review({
  items,
  onReview,
}: {
  items: ReviewItem[];
  onReview: (item: ReviewItem) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const [reveal, setReveal] = useState<string>();
  const [selected, setSelected] = useState<number>();
  const [position, setPosition] = useState(0);
  const today = dayKey();
  const due = items.filter((item) => item.due <= today);
  const visible = showAll ? items : due;
  const current = visible[position % (visible.length || 1)];
  function finishReview(remembered: boolean) {
    onReview({
      ...current,
      step: remembered ? Math.min(current.step + 1, reviewIntervals.length - 1) : 0,
      due: offsetDay(remembered ? reviewIntervals[Math.min(current.step, reviewIntervals.length - 1)] : 1),
    });
    setReveal(undefined);
    setSelected(undefined);
    if (showAll) setPosition(position + 1);
  }
  return (
    <section className="surface progress-panel" id="review">
      <div className="between panel-top">
        <div>
          <span className="eyebrow">
            <BookMarked size={15} /> ÔN CÁCH QUÃNG
          </span>
          <h2>Sổ ôn tập</h2>
        </div>
        <span className="tag">{due.length} đến hạn</span>
      </div>
      {!items.length ? (
        <div className="empty-state">
          <BookMarked size={26} />
          <strong>Chưa có mục cần ôn</strong>
          <p>Các câu làm sai sẽ tự động xuất hiện tại đây để bạn luyện lại.</p>
        </div>
      ) : (
        <>
          <div className="chips">
            <button
              className={!showAll ? "chip-active" : ""}
              aria-pressed={!showAll}
              onClick={() => {
                setShowAll(false);
                setPosition(0);
                setReveal(undefined);
                setSelected(undefined);
              }}
            >
              Đến hạn ({due.length})
            </button>
            <button
              className={showAll ? "chip-active" : ""}
              aria-pressed={showAll}
              onClick={() => {
                setShowAll(true);
                setPosition(0);
                setReveal(undefined);
                setSelected(undefined);
              }}
            >
              Tất cả ({items.length})
            </button>
          </div>
          {current ? (
            <div className="review-card">
              <div className="between">
                <span className="metadata">
                  Mục {(position % visible.length) + 1}/{visible.length}
                </span>
                <span className="metadata">Ôn vào {formatDay(current.due)}</span>
              </div>
              {current.question.source && (
                <p lang="en" className="reading-text">
                  {current.question.source}
                </p>
              )}
              {current.question.audioId && (
                <ListeningPlayer key={current.question.audioId} id={current.question.audioId} />
              )}
              <h3 lang="en">{current.question.prompt}</h3>
              {current.question.order && (
                <ol className="review-order" type="A" lang="en">
                  {current.question.order.map((line) => <li key={line}>{line}</li>)}
                </ol>
              )}
              {reveal === current.key ? (
                <div>
                  {selected === undefined ? (
                    <p><strong lang="en">{current.question.choices[current.question.correct]}</strong><br />{current.question.explanation}</p>
                  ) : (
                    <AnswerFeedback key={current.key} correct={selected === current.question.correct}>
                      <p><strong lang="en">{current.question.choices[current.question.correct]}</strong><br />{current.question.explanation}</p>
                    </AnswerFeedback>
                  )}
                  <TheoryLink id={questionTheory(current.question)} />
                </div>
              ) : (
                <>
                  <TheoryLink id={questionTheory(current.question)} label="Trợ giúp" />
                  <div className="choices" role="group" aria-label="Chọn đáp án ôn tập">
                    {current.question.choices.map((choice, index) => (
                      <button key={choice} type="button" className="choice" onClick={() => {
                        setSelected(index);
                        setReveal(current.key);
                      }}>
                        <span className="choice-letter">{String.fromCharCode(65 + index)}</span>
                        <span lang="en">{choice}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="between quiz-actions">
                <button
                  className="button button-quiet"
                  disabled={visible.length < 2}
                  onClick={() => {
                    setPosition(position + 1);
                    setReveal(undefined);
                    setSelected(undefined);
                  }}
                >
                  Mục tiếp <ChevronRight size={16} />
                </button>
                {reveal === current.key ? (
                  <div className="practice-actions">
                    <button className="button button-secondary" onClick={() => finishReview(false)}>
                      Ôn lại ngày mai
                    </button>
                    <button className="button button-primary" onClick={() => finishReview(true)}>
                      <Check size={16} /> Đã nhớ
                    </button>
                  </div>
                ) : (
                  <button
                    className="button button-secondary"
                    onClick={() => setReveal(current.key)}
                  >
                    Hiện đáp án
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="empty-state">Bạn đã ôn hết các mục đến hạn hôm nay.</p>
          )}
        </>
      )}
    </section>
  );
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" }).format(
    new Date(date.length === 10 ? `${date}T12:00:00` : date),
  );
}

function SavedSpeakingRecording({ attempt, onReport }: {
  attempt: Attempt;
  onReport: (id: string, value: SpeakingFeedback) => void;
}) {
  const player = useRef<HTMLAudioElement>(null);
  if (!attempt.audio) return null;
  const task = savedSpeakingTask(attempt);
  return (
    <>
      <AudioPlayback blob={attempt.audio} ref={player} />
      {task && (
        <SpeakingAssessment
          audio={attempt.audio}
          player={player}
          task={task}
          report={attempt.speakingFeedback}
          onReport={(value) => onReport(attempt.id, value)}
        />
      )}
    </>
  );
}

function attemptSummary(attempt: Attempt) {
  if (attempt.writingFeedback && !attempt.speakingFeedback) {
    return `Writing ${writingTotal(attempt.writingFeedback)}/100`;
  }
  if (attempt.speakingFeedback) {
    const score = speakingTotal(attempt.speakingFeedback);
    return score === undefined ? "Có nhận xét Nói" : `Speaking ${score}/100`;
  }
  return attempt.total ? `${attempt.score}/${attempt.total}` : "Đã lưu";
}

export default function Progress({
  progress,
  level,
  onAssessment,
  onSpeakingFeedback,
  onWritingFeedback,
  onWritingRevision,
  onPractice,
  onLesson,
  onReview,
  onRest,
  onExport,
  onImport,
  busy,
}: {
  progress: LearningProgress;
  level: Level;
  onAssessment: () => void;
  onSpeakingFeedback: (id: string, value: SpeakingFeedback) => void;
  onWritingFeedback: (id: string, value: WritingFeedback) => void;
  onWritingRevision: (id: string, value: WritingRevision) => void;
  onPractice: (skill: Skill, level: Level) => void;
  onLesson: (day: number) => void;
  onReview: (item: ReviewItem) => void;
  onRest: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  busy: boolean;
}) {
  const [band, setBand] = useState<Level>(level);
  const [historySize, setHistorySize] = useState(5);
  const file = useRef<HTMLInputElement>(null);
  const lastWeek = Array.from({ length: 7 }, (_, i) => offsetDay(i - 6));
  const activityByDate = lastWeek.map(
    (date) => progress.attempts.filter((attempt) => dayKey(new Date(attempt.date)) === date).length,
  );
  const maximum = Math.max(3, ...activityByDate);
  const rested = progress.rests.includes(dayKey());
  const completed = Object.keys(progress.days).length;
  const diagnostic = progress.attempts.find((attempt) => attempt.diagnostic);
  useEffect(() => {
    function scrollToReview() {
      if (window.location.hash === "#tien-do/review") {
        const review = document.getElementById("review");
        if (review) window.scrollBy(0, review.getBoundingClientRect().top - 20);
      }
    }
    const frame = requestAnimationFrame(scrollToReview);
    window.addEventListener("hashchange", scrollToReview);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", scrollToReview);
    };
  }, []);
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">
          <CalendarDays size={15} /> NHỮNG BƯỚC ĐÃ ĐI
        </span>
        <h1>Báo cáo & dữ liệu</h1>
        <p>Theo dõi việc học và quản lý dữ liệu được lưu trên thiết bị này.</p>
      </header>
      <ExamReadiness attempts={progress.attempts} />
      <div className="metrics-grid progress-metrics">
        <div className="metric surface">
          <IconBox tone="amber">
            <Flame size={21} />
          </IconBox>
          <div>
            <p>Chuỗi ngày học</p>
            <strong>
              {streak(progress)} <small>ngày</small>
            </strong>
          </div>
        </div>
        <div className="metric surface">
          <IconBox tone="sage">
            <BookMarked size={21} />
          </IconBox>
          <div>
            <p>Bài học hoàn thành</p>
            <strong>
              {completed} <small>/ {lessons.length}</small>
            </strong>
          </div>
        </div>
        <div className="metric surface">
          <IconBox tone="lilac">
            <Leaf size={21} />
          </IconBox>
          <div>
            <p>Khoảng nghỉ & trò chơi</p>
            <strong>
              {progress.breaks + progress.games} <small>phiên</small>
            </strong>
          </div>
        </div>
      </div>
      <AssessmentReport
        report={diagnostic?.diagnostic}
        date={diagnostic && formatDay(diagnostic.date)}
        onStart={onAssessment}
      />
      <SkillInsights
        progress={progress}
        target={level}
        onPractice={onPractice}
        onLesson={onLesson}
      />
      <div className="progress-grid">
        <section className="surface progress-panel">
          <div className="panel-top">
            <span className="eyebrow">
              <Clock3 size={15} /> 7 NGÀY GẦN NHẤT
            </span>
            <h2>Nhịp học trong tuần</h2>
          </div>
          <div className="weekly-chart" aria-label="Số phiên học trong 7 ngày gần nhất">
            {lastWeek.map((date, i) => (
              <div className="chart-column" key={date}>
                <span className="metadata">{activityByDate[i]}</span>
                <div className="chart-track">
                  <span
                    className={i === 6 ? "chart-today" : ""}
                    style={{ height: `${Math.max(4, (activityByDate[i] / maximum) * 100)}%` }}
                  />
                </div>
                <small>{i === 6 ? "Hôm nay" : formatDay(date)}</small>
              </div>
            ))}
          </div>
          <div className="rest-note">
            <Leaf size={18} />
            <p>
              {rested
                ? "Hôm nay đã được đánh dấu nghỉ, chuỗi học sẽ được giữ."
                : "Bạn có thể nghỉ hôm nay mà vẫn giữ chuỗi ngày học."}
            </p>
            <button className="text-button" onClick={onRest}>
              {rested ? "Bỏ ngày nghỉ" : "Đánh dấu nghỉ"}
            </button>
          </div>
        </section>
        <section className="surface progress-panel">
          <div className="between panel-top">
            <div>
              <span className="eyebrow">LUYỆN THI</span>
              <h2>Theo kỹ năng</h2>
            </div>
            <div className="chips">
              {levels.map((item) => (
                <button
                  className={band === item ? "chip-active" : ""}
                  key={item}
                  aria-pressed={band === item}
                  onClick={() => setBand(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="skill-progress">
            {skills.map((skill) => {
              const attempts = progress.attempts.filter(
                (attempt) => attempt.type === skill.id && attempt.level === band,
              );
              const Icon = skillIcons[skill.id];
              const latest = attempts[0];
              const percent = latest?.total
                ? Math.round(((latest.score ?? 0) / latest.total) * 100)
                : undefined;
              return (
                <div key={skill.id} className="skill-progress-row">
                  <Icon size={17} />
                  <div>
                    <div className="between">
                      <strong>{skill.name}</strong>
                      <span className="metadata">
                        {latest
                          ? percent === undefined
                            ? `${attempts.length} bài đã lưu`
                            : `${percent}% · ${attempts.length} lượt`
                          : "Chưa luyện"}
                      </span>
                    </div>
                    {skill.id !== "writing" && skill.id !== "speaking" && (
                      <div className="meter">
                        <div style={{ width: `${percent ?? 0}%` }} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        <Review items={progress.review} onReview={onReview} />
        <section className="surface progress-panel">
          <div className="panel-top">
            <span className="eyebrow">
              <CalendarDays size={15} /> NHẬT KÝ HỌC
            </span>
            <h2>Lịch sử học tập</h2>
          </div>
          {!progress.attempts.length ? (
            <div className="empty-state">
              <CalendarDays size={26} />
              <strong>Chưa có hoạt động</strong>
              <p>Hoàn thành bài học hoặc luyện một kỹ năng để bắt đầu.</p>
            </div>
          ) : (
            <>
              <div className="history-list">
                {progress.attempts.slice(0, historySize).map((attempt) => {
                  const writing = savedWritingSubmission(attempt);
                  return (
                    <details className="answer-detail" key={attempt.id}>
                      <summary>
                        <div>
                          <strong>{attempt.title}</strong>
                          <p className="metadata">
                            {formatDay(attempt.date)} ·{" "}
                            {attempt.diagnostic
                              ? "Báo cáo kỹ năng"
                              : attempt.type === "placement"
                                ? "Bản cũ"
                                : attempt.level}{" "}
                            · {Math.max(1, Math.round(attempt.seconds / 60))} phút
                          </p>
                        </div>
                        <span className="history-score">
                          {attemptSummary(attempt)}
                        </span>
                        <ChevronRight className="detail-chevron" size={16} />
                      </summary>
                      <div className="answer-detail-content">
                        {attempt.diagnostic && (
                          <AssessmentReport report={attempt.diagnostic} compact />
                        )}
                        {attempt.diagnostic?.productive.map(
                          (item) =>
                            item.text && (
                              <div key={item.skill}>
                                <strong>
                                  {item.skill === "writing" ? "Bài viết" : "Ghi chú phần Nói"}
                                </strong>
                                <p className="attempt-text">{item.text}</p>
                              </div>
                            ),
                        )}
                        {attempt.text && <p className="attempt-text">{attempt.text}</p>}
                        {attempt.checklist && (
                          <p>Tự đánh giá: {attempt.checklist.join(", ") || "Chưa chọn tiêu chí"}</p>
                        )}
                        {attempt.audio && <SavedSpeakingRecording attempt={attempt} onReport={onSpeakingFeedback} />}
                        {writing && isWritingSubmission(writing) && (
                          <WritingAssessment submission={writing} report={attempt.writingFeedback}
                            onReport={(value) => onWritingFeedback(attempt.id, value)} revision={attempt.writingRevision}
                            onRevision={(value) => onWritingRevision(attempt.id, value)} />
                        )}
                        {attempt.answers && <AnswerSummary answers={attempt.answers} />}
                      </div>
                    </details>
                  );
                })}
              </div>
              {historySize < progress.attempts.length && (
                <button
                  className="text-button history-more"
                  onClick={() => setHistorySize(historySize + 5)}
                >
                  Xem thêm <ArrowRight size={16} />
                </button>
              )}
            </>
          )}
        </section>
      </div>
      <section className="surface backup-panel">
        <IconBox tone="sage">
          <Database size={22} />
        </IconBox>
        <div>
          <h2>Dữ liệu trên thiết bị</h2>
          <p>
            Tiến độ, bài viết và bản ghi âm không được tải lên máy chủ. Nếu xóa dữ liệu trình duyệt,
            bạn sẽ mất các mục chưa sao lưu.
          </p>
          <div className="backup-actions">
            <button className="button button-primary" disabled={busy} onClick={onExport}>
              <Download size={17} /> Xuất bản sao lưu
            </button>
            <button
              className="button button-secondary"
              disabled={busy}
              onClick={() => file.current?.click()}
            >
              <Upload size={17} /> Nhập tệp JSON
            </button>
          </div>
          <span className="metadata backup-note">
            <ShieldCheck size={15} /> Tệp nhập sẽ thay thế dữ liệu hiện tại sau khi bạn xác nhận.
          </span>
        </div>
        <input
          type="file"
          accept=".json,application/json"
          ref={file}
          hidden
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) onImport(chosen);
            event.target.value = "";
          }}
        />
      </section>
    </>
  );
}
