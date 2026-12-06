import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Flame,
  GraduationCap,
  Leaf,
  Minus,
  Settings2,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { lazy, Suspense, type CSSProperties } from "react";
import { lessons, type Skill } from "./content";
import SectionCards from "./SectionCards";
import { dayKey, streak, studySecondsOn, type Profile, type Progress } from "./storage";
import { deskImage, IconBox } from "./ui";

const SectionCount = lazy(() => import("./SectionCount"));
const PracticeDirection = lazy(() => import("./PracticeDirection"));
const focusImage = `${import.meta.env.BASE_URL}images/bloom-focus.webp`;
const dayLabel = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const weekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function StudyGoal({
  profile,
  progress,
  now,
  onSettings,
}: {
  profile: Profile;
  progress: Progress;
  now: Date;
  onSettings: () => void;
}) {
  const studied = studySecondsOn(progress.attempts, now);
  const minutes = Math.floor(studied / 60);
  const percentage = Math.min(Math.floor((studied * 100) / (profile.minutes * 60)), 100);
  const activeDays = new Set([
    ...Object.values(progress.days),
    ...progress.attempts.map(({ date }) => dayKey(new Date(date))),
  ]);
  const restDays = new Set(progress.rests);
  const currentStreak = streak(progress);
  const week = Array.from(
    { length: 7 },
    (_, index) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index, 12),
  );

  return (
    <section className="surface study-goal" aria-labelledby="study-goal-title">
      <div className="study-goal-heading">
        <h2 id="study-goal-title">Mục tiêu hôm nay</h2>
        <button
          className="icon-button"
          type="button"
          aria-label="Chỉnh thời gian học mỗi ngày"
          title="Chỉnh thời gian học mỗi ngày"
          onClick={onSettings}
        >
          <Settings2 size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="study-goal-meter">
        <div
          className="study-goal-ring"
          role="progressbar"
          aria-label="Tiến độ mục tiêu học hôm nay"
          aria-valuenow={percentage}
          style={{ "--goal-fill": `${percentage}%` } as CSSProperties}
        >
          <span aria-hidden="true">{percentage}%</span>
        </div>
        <div>
          <p className="study-goal-minutes">
            <strong>{minutes}</strong>
            <span> / {profile.minutes} phút</span>
          </p>
          <p className="study-goal-caption">
            {percentage === 100 ? "Đã đạt mục tiêu" : "Đã học hôm nay"}
          </p>
        </div>
      </div>
      <div className="study-goal-week">
        <div className="study-goal-week-heading">
          <h3>7 ngày gần đây</h3>
          <span className="study-streak" aria-label={`Chuỗi học ${currentStreak} ngày`}>
            <Flame size={15} aria-hidden="true" /> {currentStreak} ngày
          </span>
        </div>
        <ul className="study-week" aria-label="Lịch học bảy ngày gần đây">
          {week.map((date, index) => {
            const key = dayKey(date);
            const state = activeDays.has(key) ? "study" : restDays.has(key) ? "rest" : "empty";
            return (
              <li key={key}>
                <time
                  className="study-week-day"
                  dateTime={key}
                  data-state={state}
                  aria-current={index === week.length - 1 ? "date" : undefined}
                  aria-label={`${dayLabel.format(date)}, ${state === "study" ? "đã học" : state === "rest" ? "ngày nghỉ" : "chưa học"}`}
                >
                  <span>{weekdays[date.getDay()]}</span>
                  <span className="study-week-marker" aria-hidden="true">
                    {state === "study" ? (
                      <Check size={13} />
                    ) : state === "rest" ? (
                      <Minus size={12} />
                    ) : (
                      <i />
                    )}
                  </span>
                </time>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default function Dashboard({
  profile,
  progress,
  seen,
  onStart,
  onQuick,
  onReview,
  onPlacement,
  onReport,
  onChoose,
  onSections,
  onSettings,
  onTopic,
  onBreak,
  onEffects,
}: {
  profile: Profile;
  progress: Progress;
  seen: ReadonlySet<string>;
  onStart: (day: number) => void;
  onQuick: () => void;
  onReview: () => void;
  onPlacement: () => void;
  onReport: () => void;
  onChoose: (skill: Skill) => void;
  onSections: () => void;
  onSettings: () => void;
  onTopic: (id: string) => void;
  onBreak: () => void;
  onEffects: () => void;
}) {
  const now = new Date();
  const today = dayKey(now);
  const incomplete = lessons.findIndex((_, index) => !progress.days[index]);
  const day = Math.max(0, incomplete);
  const lesson = lessons[day];
  const completed = Object.keys(progress.days).length;
  const due = progress.review.filter((item) => item.due <= today).length;
  const hasAssessment = progress.attempts.some((attempt) => attempt.diagnostic);

  return (
    <div className="today">
      <header className="page-heading today-heading">
        <div>
          <time className="today-date" dateTime={today}>
            <CalendarDays size={15} aria-hidden="true" /> {dayLabel.format(now)}
          </time>
          <h1>{profile.gameMode ? "Hành trình Aptis" : "Hôm nay học gì?"}</h1>
        </div>
        <button className="button button-secondary today-level" type="button" onClick={onSettings}>
          <Target size={17} aria-hidden="true" /> Aptis {profile.level}
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </header>

      <div className="today-overview">
        <section className="focus-card" aria-labelledby="focus-title">
          {profile.gameMode ? (
            <div className="game-landscape" aria-hidden="true">
              <span className="game-grove" />
            </div>
          ) : (
            <div className="focus-art">
              <img src={focusImage} alt="" width="1120" height="747" fetchPriority="high" />
            </div>
          )}
          <div className="focus-content">
            <span className="focus-label">
              <Zap size={15} aria-hidden="true" /> Aptis · {profile.level}
            </span>
            <h2 id="focus-title">
              {profile.gameMode ? (
                <>
                  Rừng
                  <br /> Tri Thức
                </>
              ) : (
                <>
                  Luyện nhanh
                  <br /> mỗi ngày
                </>
              )}
            </h2>
            <p>Ngữ pháp & từ vựng, Đọc và Nghe.</p>
            <div className="focus-actions">
              <button className="button focus-start" type="button" onClick={onQuick}>
                Luyện câu mới <ArrowRight size={17} aria-hidden="true" />
              </button>
              <Suspense fallback={null}>
                <SectionCount skill="mixed" level={profile.level} seen={seen} />
              </Suspense>
            </div>
          </div>
        </section>
        <StudyGoal profile={profile} progress={progress} now={now} onSettings={onSettings} />
      </div>

      <section className="dashboard-section today-skills" aria-labelledby="today-skills-title">
        <div className="section-heading">
          <h2 id="today-skills-title">Luyện theo kỹ năng</h2>
          <button className="text-button" type="button" onClick={onSections}>
            Xem tất cả <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
        <SectionCards level={profile.level} seen={seen} onChoose={onChoose} />
      </section>

      <div className="today-details">
        <section aria-labelledby="today-path-title">
          <div className="section-heading">
            <h2 id="today-path-title">Lộ trình hằng ngày</h2>
            <span className="metadata today-lesson-count">
              {completed}/{lessons.length} bài
            </span>
          </div>
          <div className="surface today-lesson">
            {profile.gameMode ? (
              <div className="game-lesson-art" aria-hidden="true" />
            ) : (
              <img src={deskImage} alt="" width="1280" height="853" loading="lazy" />
            )}
            <div className="today-lesson-copy">
              <div className="today-lesson-meta">
                <span>{incomplete < 0 ? "Ôn lại" : `Bài ${day + 1}`}</span>
                <span>
                  <Clock3 size={14} aria-hidden="true" /> 22 phút
                </span>
              </div>
              <h3 lang="en">{lesson.title}</h3>
              <p>{lesson.description}</p>
              <button className="text-button" type="button" onClick={() => onStart(day)}>
                {incomplete < 0 ? "Ôn lại bài học" : "Bắt đầu bài học"}{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
          <details className="surface curriculum-details">
            <summary>
              <BookOpen size={18} aria-hidden="true" /> Xem {lessons.length} bài học
              <ChevronRight className="detail-chevron" size={17} aria-hidden="true" />
            </summary>
            <div className="curriculum-list">
              {lessons.map((item, index) => (
                <button key={item.title} type="button" onClick={() => onStart(index)}>
                  <span className="lesson-number">
                    {progress.days[index] ? (
                      <Check size={17} aria-label="Đã hoàn thành" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span>
                    <strong lang="en">{item.title}</strong>
                    <small>
                      {item.subject} · {progress.days[index] ? "Ôn lại" : "22 phút"}
                    </small>
                  </span>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              ))}
            </div>
          </details>
        </section>

        <section aria-labelledby="today-review-title">
          <div className="section-heading">
            <h2 id="today-review-title">Ôn tập & đánh giá</h2>
          </div>
          <div className="surface today-shortcuts">
            <button type="button" className="today-shortcut" onClick={onReview}>
              <IconBox tone="sage">
                <BookMarked size={19} />
              </IconBox>
              <span>
                <strong>Sổ ôn tập</strong>
                <small>{due ? `${due} câu đến hạn` : "Chưa có câu đến hạn"}</small>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="today-shortcut"
              onClick={hasAssessment ? onReport : onPlacement}
            >
              <IconBox tone="blue">
                <GraduationCap size={20} />
              </IconBox>
              <span>
                <strong>{hasAssessment ? "Báo cáo kỹ năng" : "Đánh giá kỹ năng"}</strong>
                <small>{hasAssessment ? "Xem lại kết quả" : "Làm bài chẩn đoán"}</small>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
            <Suspense fallback={null}>
              <PracticeDirection
                level={profile.level}
                progress={progress}
                seen={seen}
                onTopic={onTopic}
              />
            </Suspense>
            <button type="button" className="today-shortcut" onClick={onBreak}>
              <IconBox tone="amber">
                <Leaf size={19} />
              </IconBox>
              <span>
                <strong>Nghỉ 60 giây</strong>
                <small>Bài thở ngắn</small>
              </span>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
            {profile.gameMode && (
              <button type="button" className="today-shortcut" onClick={onEffects}>
                <IconBox tone="lilac"><Sparkles size={19} /></IconBox>
                <span><strong>Kho hiệu ứng PixelFX</strong><small>Khám phá và phát thử hiệu ứng</small></span>
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
