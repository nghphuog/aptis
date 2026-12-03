import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  BookMarked,
  LibraryBig,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  Clock3,
  Flame,
  GraduationCap,
  House,
  Leaf,
  Moon,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sprout,
  Sun,
  Target,
  X,
} from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { lessons, levels, skills, type Level, type Skill } from "./content";
import type { BreakMode } from "./Relax";
import type { Activity, Result } from "./Study";
import {
  dayKey,
  emptyProgress,
  exportBackup,
  hasLearningHistory,
  hasSavedProfile,
  loadProfile,
  loadProgress,
  readBackup,
  saveProfile,
  saveProgress,
  streak,
  studySecondsOn,
  type Attempt,
  type Profile,
  type Progress,
  type ReviewItem,
} from "./storage";
import { deskImage, Dialog, IconBox, skillIcons } from "./ui";
import { learningHistory, questionKey } from "./learning-history";

const ProgressPage = lazy(() => import("./Progress"));
const Relax = lazy(() => import("./Relax"));
const BreakDialog = lazy(() =>
  import("./Relax").then(({ BreakDialog }) => ({ default: BreakDialog })),
);
const Study = lazy(() => import("./Study"));
const SectionCount = lazy(() => import("./SectionCount"));
const Knowledge = lazy(() => import("./Knowledge"));

const nav = [
  { id: "hom-nay", label: "Hôm nay", short: "Hôm nay", icon: House },
  { id: "luyen-section", label: "Luyện Section", short: "Luyện Section", icon: BookOpen },
  { id: "kien-thuc", label: "Kiến thức", short: "Kiến thức", icon: LibraryBig },
  { id: "thu-gian", label: "Thư giãn", short: "Thư giãn", icon: Leaf },
  {
    id: "tien-do",
    label: "Báo cáo & dữ liệu",
    short: "Báo cáo",
    icon: ChartNoAxesColumnIncreasing,
  },
] as const;
type View = (typeof nav)[number]["id"];
const lessonNumber = (day: number) => String(day + 1).padStart(2, "0");
const levelDescriptions: Record<Level, string> = {
  B1: "Trung cấp",
  B2: "Trung cấp cao",
  C1: "Nâng cao",
};

function locationView(): View {
  const [hash] = window.location.hash.split("/");
  return nav.find((item) => `#${item.id}` === hash)?.id ?? "hom-nay";
}

function Settings({
  profile,
  onUpdate,
  onClose,
  onPlacement,
}: {
  profile: Profile;
  onUpdate: (profile: Profile) => void;
  onClose: () => void;
  onPlacement: () => void;
}) {
  const [draft, setDraft] = useState(profile);
  return (
    <Dialog title="Cài đặt học tập" onClose={onClose}>
      <p className="dialog-intro">Chọn một mục tiêu phù hợp với thời gian và nhịp học của bạn.</p>
      <fieldset className="settings-field">
        <legend>Cấp độ mục tiêu</legend>
        <div className="settings-options">
          {levels.map((level) => (
            <button
              className={draft.level === level ? "setting-selected" : ""}
              aria-pressed={draft.level === level}
              key={level}
              onClick={() => setDraft({ ...draft, level })}
            >
              <strong>{level}</strong>
              <span>{levelDescriptions[level]}</span>
            </button>
          ))}
        </div>
        <button className="text-button settings-test" onClick={onPlacement}>
          Làm bài đánh giá theo kỹ năng <ArrowRight size={15} />
        </button>
      </fieldset>
      <fieldset className="settings-field">
        <legend>Mục tiêu mỗi ngày</legend>
        <div className="settings-options">
          {([15, 20, 30] as const).map((minutes) => (
            <button
              className={draft.minutes === minutes ? "setting-selected" : ""}
              aria-pressed={draft.minutes === minutes}
              key={minutes}
              onClick={() => setDraft({ ...draft, minutes })}
            >
              <strong>{minutes} phút</strong>
            </button>
          ))}
        </div>
      </fieldset>
      <div className="settings-toggles">
        <label>
          <span>
            <Moon size={17} /> Giao diện ban đêm
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={draft.theme === "night"}
            onChange={(e) => setDraft({ ...draft, theme: e.target.checked ? "night" : "light" })}
          />
        </label>
        <label>
          <span>
            <Sparkles size={17} /> Hiệu ứng chuyển động
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={draft.motion}
            onChange={(e) => setDraft({ ...draft, motion: e.target.checked })}
          />
        </label>
      </div>
      <div className="end">
        <button
          className="button button-primary"
          onClick={() => {
            onUpdate(draft);
            onClose();
          }}
        >
          <Check size={17} /> Lưu cài đặt
        </button>
      </div>
    </Dialog>
  );
}

function Welcome({
  profile,
  onFinish,
}: {
  profile: Profile;
  onFinish: (profile: Profile, route: "assessment" | "study") => void;
}) {
  const [route, setRoute] = useState<"assessment" | "study">("study");
  const [draft, setDraft] = useState(profile);
  return (
    <Dialog title="Chào mừng đến Bloom English" onClose={() => onFinish(profile, "study")}>
      <p className="dialog-intro">
        Chọn cách bắt đầu. Bạn có thể thay đổi mục tiêu bất cứ lúc nào.
      </p>
      <fieldset className="settings-field">
        <legend>Bắt đầu từ đâu?</legend>
        <div className="settings-options diagnostic-options">
          <button
            type="button"
            className={route === "study" ? "setting-selected" : ""}
            aria-pressed={route === "study"}
            onClick={() => setRoute("study")}
          >
            <strong>Chọn mục tiêu</strong>
            <span>Vào bài học hôm nay</span>
          </button>
          <button
            type="button"
            className={route === "assessment" ? "setting-selected" : ""}
            aria-pressed={route === "assessment"}
            onClick={() => setRoute("assessment")}
          >
            <strong>Làm bài đánh giá</strong>
            <span>Khoảng 12–18 phút cho phần trắc nghiệm nhanh</span>
          </button>
        </div>
      </fieldset>
      <fieldset className="settings-field">
        <legend>Cấp độ mục tiêu</legend>
        <div className="settings-options">
          {levels.map((level) => (
            <button
              type="button"
              key={level}
              className={draft.level === level ? "setting-selected" : ""}
              aria-pressed={draft.level === level}
              onClick={() => setDraft({ ...draft, level })}
            >
              <strong>{level}</strong>
              <span>{levelDescriptions[level]}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="settings-field">
        <legend>Thời gian học mỗi ngày</legend>
        <div className="settings-options">
          {([15, 20, 30] as const).map((minutes) => (
            <button
              type="button"
              key={minutes}
              className={draft.minutes === minutes ? "setting-selected" : ""}
              aria-pressed={draft.minutes === minutes}
              onClick={() => setDraft({ ...draft, minutes })}
            >
              <strong>{minutes} phút</strong>
            </button>
          ))}
        </div>
      </fieldset>
      <p className="metadata welcome-privacy">
        <ShieldCheck size={15} /> Cài đặt và tiến độ được lưu trên thiết bị này.
      </p>
      <div className="between confirm-actions">
        <button
          type="button"
          className="button button-quiet"
          onClick={() => onFinish(profile, "study")}
        >
          Để sau
        </button>
        <button
          type="button"
          className="button button-primary"
          onClick={() => onFinish(draft, route)}
        >
          {route === "assessment" ? "Đến bài đánh giá" : "Vào trang Hôm nay"}{" "}
          <ArrowRight size={17} />
        </button>
      </div>
    </Dialog>
  );
}

function Sidebar({
  view,
  profile,
  go,
  settings,
}: {
  view: View;
  profile: Profile;
  go: (view: View) => void;
  settings: () => void;
}) {
  return (
    <aside className="sidebar">
      <a
        href="#hom-nay"
        className="brand"
        onClick={(e) => {
          e.preventDefault();
          go("hom-nay");
        }}
        aria-label="Bloom English – Hôm nay"
      >
        <span className="brand-mark">
          <Sprout size={23} strokeWidth={1.7} />
        </span>
        <span>
          <strong>Bloom English</strong>
          <small>HỌC CHẬM, HIỂU SÂU</small>
        </span>
      </a>
      <div className="nav-group">
        <p className="nav-caption">KHÔNG GIAN HỌC</p>
        <nav aria-label="Điều hướng chính">
          {nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={view === item.id ? "page" : undefined}
              className={view === item.id ? "active-nav" : ""}
              onClick={(e) => {
                e.preventDefault();
                go(item.id);
              }}
            >
              <item.icon size={19} strokeWidth={1.8} />
              <span className="desktop-nav-label">{item.label}</span>
              <span className="mobile-nav-label">{item.short}</span>
              {view === item.id && <span className="nav-dot" />}
            </a>
          ))}
        </nav>
      </div>
      <div className="sidebar-bottom">
        <button className="goal-card" onClick={settings}>
          <div className="goal-top">
            <Target size={16} />
            <span>MỤC TIÊU CỦA BẠN</span>
          </div>
          <strong>Aptis {profile.level}</strong>
          <span className="goal-time">
            {profile.minutes} phút mỗi ngày <ArrowDownRight size={16} />
          </span>
        </button>
        <button className="settings-link" onClick={settings}>
          <Settings2 size={19} strokeWidth={1.75} /> Cài đặt
        </button>
      </div>
    </aside>
  );
}

function SectionCards({
  expanded = false,
  level,
  progress,
  seen,
  onChoose,
}: {
  expanded?: boolean;
  level: Level;
  progress: Progress;
  seen: ReadonlySet<string>;
  onChoose: (skill: Skill) => void;
}) {
  return (
    <div className={expanded ? "section-card-grid expanded-grid" : "section-card-grid"}>
      {skills.map((skill) => {
        const Icon = skillIcons[skill.id];
        const practiced = progress.attempts.some(
          (attempt) => attempt.type === skill.id && attempt.level === level,
        );
        return (
          <button className="skill-card surface" key={skill.id} onClick={() => onChoose(skill.id)}>
            <div className="skill-card-top">
              <IconBox tone={skill.tone} small={!expanded}>
                <Icon size={expanded ? 23 : 20} strokeWidth={1.75} />
              </IconBox>
              {practiced && expanded ? (
                <span className="tag">
                  <Check size={14} /> Đã luyện
                </span>
              ) : (
                <ChevronRight className="skill-arrow" size={16} />
              )}
            </div>
            <div className="skill-copy">
              <strong>{skill.name}</strong>
              <span>{skill.description}</span>
            </div>
            {expanded && (
              <div className="skill-card-foot">
                <span>
                  <Clock3 size={15} /> {skill.duration} phút
                </span>
                <Suspense fallback={<span />}>
                  <SectionCount skill={skill.id} level={level} seen={seen} />
                </Suspense>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Dashboard({
  profile,
  progress,
  onStart,
  onQuick,
  onReview,
  onPlacement,
  onChoose,
  seen,
  go,
  settings,
  onBreak,
}: {
  profile: Profile;
  progress: Progress;
  onStart: (day: number) => void;
  onQuick: () => void;
  onReview: () => void;
  onPlacement: () => void;
  onChoose: (skill: Skill) => void;
  seen: ReadonlySet<string>;
  go: (view: View) => void;
  settings: () => void;
  onBreak: () => void;
}) {
  const incomplete = lessons.findIndex((_, index) => !progress.days[index]);
  const day = Math.max(incomplete, 0);
  const lesson = lessons[day];
  const todaySeconds = studySecondsOn(progress.attempts);
  const goalSeconds = profile.minutes * 60;
  const doneToday = todaySeconds >= goalSeconds;
  const today = dayKey();
  const due = progress.review.filter((item) => item.due <= today).length;
  const date = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  return (
    <>
      <header className="page-heading dashboard-heading">
        <div>
          <span className="eyebrow">
            <Sun size={16} strokeWidth={1.8} /> GÓC HỌC HẰNG NGÀY
          </span>
          <h1>Hôm nay, học gì nhỉ?</h1>
          <p>Một chút tiếng Anh mỗi ngày, theo nhịp của riêng bạn.</p>
        </div>
        <div className="date-label">
          <CalendarDays size={16} strokeWidth={1.7} />
          <span>{date}</span>
        </div>
      </header>
      <section className="surface practice-launcher" aria-labelledby="quick-practice-title">
        <IconBox tone="sage"><Sparkles size={23} /></IconBox>
        <div className="practice-launcher-copy">
          <h2 id="quick-practice-title">Luyện nhanh Aptis · {profile.level}</h2>
          <p>Ngữ pháp & từ vựng, Đọc và Nghe.</p>
          <Suspense fallback={null}>
            <SectionCount skill="mixed" level={profile.level} seen={seen} />
          </Suspense>
        </div>
        <div className="practice-actions">
          <button className="button button-primary" onClick={onQuick}>Luyện câu mới</button>
          <button className="button button-secondary" onClick={onReview}>
            <BookMarked size={16} /> Sổ ôn tập{due > 0 ? ` (${due})` : ""}
          </button>
        </div>
      </section>
      <section
        className="hero"
        aria-label="Bài học hôm nay"
        data-daylight={
          new Date().getHours() >= 18
            ? "evening"
            : new Date().getHours() >= 12
              ? "afternoon"
              : "morning"
        }
      >
        <div className="hero-art" aria-hidden="true">
          <img src={deskImage} alt="" width="1280" height="853" fetchPriority="high" />
          <span className="desk-shimmer" />
        </div>
        <div className="hero-content">
          <span className="hero-label">
            <BookOpen size={14} strokeWidth={1.8} />{" "}
            {incomplete === -1 ? "ÔN LẠI LỘ TRÌNH" : "BÀI HỌC HÔM NAY"} <span /> NGÀY{" "}
            {lessonNumber(day)}
          </span>
          <h2 lang="en">{lesson.title}</h2>
          <p>{lesson.description}</p>
          <div className="hero-actions">
            <button className="button button-cream" onClick={() => onStart(day)}>
              {incomplete === -1 ? "Ôn lại bài học" : "Bắt đầu bài học"} <ArrowRight size={17} />
            </button>
            <span>
              <Clock3 size={16} /> 22 phút
            </span>
          </div>
        </div>
        <span className="hero-index" aria-hidden="true">
          {lessonNumber(day)} <span>/</span> {lessons.length}
        </span>
      </section>
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Nhịp học của bạn</h2>
          <button className="text-button" onClick={() => go("tien-do")}>
            Xem tiến độ <ArrowRight size={15} />
          </button>
        </div>
        <div className="metrics-grid">
          <div className="metric surface">
            <IconBox tone="amber">
              <Flame size={22} strokeWidth={1.75} />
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
              <BookOpen size={21} strokeWidth={1.75} />
            </IconBox>
            <div>
              <p>Bài học hoàn thành</p>
              <strong>
                {Object.keys(progress.days).length} <small>/ {lessons.length}</small>
              </strong>
            </div>
          </div>
          <button className="metric surface metric-button" onClick={settings}>
            <IconBox tone="lilac">
              <Target size={22} strokeWidth={1.75} />
            </IconBox>
            <div>
              <p>Mục tiêu Aptis</p>
              <strong>{profile.level}</strong>
            </div>
            <ChevronRight className="metric-arrow" size={16} />
          </button>
        </div>
      </section>
      <div className="daily-goal surface">
        <div className="between">
          <strong>
            {doneToday ? <Check size={16} /> : <Clock3 size={16} />}{" "}
            {doneToday ? "Đã đạt mục tiêu hôm nay" : "Thời gian học hôm nay"}
          </strong>
          <button
            type="button"
            className="text-button"
            onClick={settings}
            title="Chỉnh mục tiêu mỗi ngày"
          >
            {Math.floor(todaySeconds / 60)} / {profile.minutes} phút <ChevronRight size={14} />
          </button>
        </div>
        <progress
          value={Math.min(todaySeconds, goalSeconds)}
          max={goalSeconds}
          aria-label="Tiến độ mục tiêu học hôm nay"
        />
        <span className="metadata">Tính theo các lượt học đã lưu hôm nay.</span>
      </div>
      <section className="dashboard-section sections-home">
        <div className="section-heading">
          <div>
            <h2>Luyện thi Aptis</h2>
            <p>Luyện từng kỹ năng theo mục tiêu của bạn.</p>
          </div>
          <button className="text-button" onClick={() => go("luyen-section")}>
            Tất cả Section <ArrowRight size={15} />
          </button>
        </div>
        <SectionCards level={profile.level} progress={progress} seen={seen} onChoose={onChoose} />
      </section>
      <div className="quick-grid">
        <section className="quick-card quick-sage">
          <IconBox tone="sage">
            <Leaf size={21} />
          </IconBox>
          <div>
            <h3>Nghỉ một chút nhé</h3>
            <p>Thả lỏng cùng một phút hít thở.</p>
          </div>
          <button className="icon-button" aria-label="Nghỉ 60 giây" onClick={onBreak}>
            <ArrowRight size={19} />
          </button>
        </section>
        <section className="quick-card quick-sand">
          <IconBox tone="amber">
            <GraduationCap size={22} />
          </IconBox>
          <div>
            <h3>
              {progress.attempts.some((attempt) => attempt.diagnostic)
                ? "Báo cáo kỹ năng của bạn"
                : "Đánh giá theo kỹ năng"}
            </h3>
            <p>Kết quả Nghe, Đọc, Nói và Viết được báo cáo riêng.</p>
          </div>
          <button
            className="icon-button"
            aria-label={
              progress.attempts.some((attempt) => attempt.diagnostic)
                ? "Xem báo cáo kỹ năng"
                : "Làm bài đánh giá theo kỹ năng"
            }
            onClick={() =>
              progress.attempts.some((attempt) => attempt.diagnostic)
                ? go("tien-do")
                : onPlacement()
            }
          >
            <ArrowRight size={19} />
          </button>
        </section>
      </div>
      <section className="dashboard-section curriculum">
        <div className="section-heading">
          <div>
            <h2>Lộ trình {lessons.length} ngày</h2>
            <p>Mỗi bài học có một chủ đề, từ vựng và bài tập ngắn.</p>
          </div>
          <span className="tag">
            {Object.keys(progress.days).length}/{lessons.length} bài
          </span>
        </div>
        <details className="surface curriculum-details">
          <summary>
            <CalendarDays size={19} /> Xem danh sách bài học{" "}
            <ChevronRight className="detail-chevron" size={18} />
          </summary>
          <div className="curriculum-list">
            {lessons.map((item, i) => (
              <button key={item.title} onClick={() => onStart(i)}>
                <span className="lesson-number">
                  {progress.days[i] ? <Check size={17} /> : lessonNumber(i)}
                </span>
                <span>
                  <strong lang="en">{item.title}</strong>
                  <small>{item.subject} · {progress.days[i] ? "Ôn lại" : "22 phút"}</small>
                </span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </details>
      </section>
    </>
  );
}

function Sections({
  level,
  selected,
  setSelected,
  progress,
  seen,
  onQuick,
  onChoose,
  onMock,
  onMockSection,
}: {
  level: Level;
  selected: Level;
  setSelected: (level: Level) => void;
  progress: Progress;
  seen: ReadonlySet<string>;
  onQuick: (level: Level) => void;
  onChoose: (skill: Skill, level: Level) => void;
  onMock: (level: Level) => void;
  onMockSection: (skill: Skill, level: Level) => void;
}) {
  return (
    <>
      <header className="page-heading">
        <span className="eyebrow">
          <BookOpen size={15} /> LUYỆN TỪNG KỸ NĂNG
        </span>
        <h1>Luyện Section</h1>
        <p>Chọn một cấp độ, rồi luyện kỹ năng bạn muốn cải thiện.</p>
      </header>
      <div className="surface level-panel">
        <div>
          <h2>Cấp độ luyện tập</h2>
          <p>
            Mục tiêu hiện tại của bạn: <strong>Aptis {level}</strong>
          </p>
        </div>
        <div className="level-tabs" aria-label="Cấp độ luyện tập">
          {levels.map((item) => (
            <button
              className={item === selected ? "level-active" : ""}
              key={item}
              aria-pressed={item === selected}
              onClick={() => setSelected(item)}
            >
              <strong>{item}</strong>
              <span>{levelDescriptions[item]}</span>
            </button>
          ))}
        </div>
      </div>
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>4 kỹ năng & phần nền tảng · {selected}</h2>
            <p>Ưu tiên câu bạn chưa gặp. Có thể mở trợ giúp trong bài luyện.</p>
          </div>
          <button className="button button-secondary" onClick={() => onQuick(selected)}>
            <Sparkles size={16} /> Luyện nhanh
          </button>
        </div>
        <SectionCards
          expanded
          level={selected}
          progress={progress}
          seen={seen}
          onChoose={(skill) => onChoose(skill, selected)}
        />
      </section>
      <div className="mock-panel surface">
        <IconBox tone="sage">
          <GraduationCap size={22} />
        </IconBox>
        <div>
          <h3>Mô phỏng theo cấu trúc Aptis General</h3>
          <p>
            Bộ đề cố định gồm 5 hợp phần, độ khó phối hợp B1–C1. Bạn có thể làm lại đề để đối chiếu tiến độ.
          </p>
        </div>
        <button className="button button-secondary" onClick={() => onMock(selected)}>
          Bắt đầu toàn bộ <ArrowRight size={16} />
        </button>
      </div>
      <div className="mock-shortcuts chips" aria-label="Mở một phần mô phỏng">
        {skills.map((item) => (
          <button key={item.id} onClick={() => onMockSection(item.id, selected)}>
            {item.id === "grammar" ? "Core · 50 câu" : item.name} <ArrowRight size={13} />
          </button>
        ))}
      </div>
    </>
  );
}

export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  const [practiceLevel, setPracticeLevel] = useState(profile.level);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [welcomePending, setWelcomePending] = useState(
    () => locationView() === "hom-nay" && !hasSavedProfile(),
  );
  const lastSaved = useRef<Progress>(emptyProgress);
  const [view, setView] = useState<View>(locationView);
  const [activity, setActivity] = useState<Activity>();
  const [studyRun, setStudyRun] = useState(0);
  const [mockIndex, setMockIndex] = useState<number>();
  const [focus, setFocus] = useState(false);
  const [settings, setSettings] = useState(false);
  const [breakMode, setBreakMode] = useState<BreakMode>();
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [busy, setBusy] = useState(false);
  const [backup, setBackup] = useState<{ profile: Profile; progress: Progress }>();

  useEffect(() => {
    let active = true;
    loadProgress()
      .then((data) => {
        if (active) {
          lastSaved.current = data;
          setProgress(data);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setNotice({
            text: "Không thể đọc dữ liệu cục bộ. Hãy kiểm tra quyền lưu trữ của trình duyệt.",
            error: true,
          });
          setReady(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!ready || lastSaved.current === progress) return;
    lastSaved.current = progress;
    saveProgress(progress).catch(() =>
      setNotice({
        text: "Không thể lưu tiến độ. Hãy xuất bản sao lưu trước khi đóng trang.",
        error: true,
      }),
    );
  }, [progress, ready]);
  useEffect(() => {
    if (!notice || notice.error) return;
    const handle = window.setTimeout(() => setNotice(undefined), 4200);
    return () => window.clearTimeout(handle);
  }, [notice]);
  useEffect(() => {
    function navigateFromHistory() {
      setView(locationView());
      setActivity(undefined);
      setMockIndex(undefined);
      setFocus(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigateFromHistory);
    return () => window.removeEventListener("hashchange", navigateFromHistory);
  }, []);

  const seen = useMemo(() => learningHistory(progress), [progress]);
  const markSeen = useCallback((key: string) => {
    setProgress((current) => current.seen?.includes(key)
      ? current
      : { ...current, seen: [...(current.seen ?? []), key] });
  }, []);

  const pageName = nav.find((item) => item.id === view)!.label;
  function updateProfile(next: Profile) {
    if (next.level !== profile.level) setPracticeLevel(next.level);
    setProfile(next);
    try {
      saveProfile(next);
    } catch {
      setNotice({ text: "Trình duyệt không cho phép lưu cài đặt.", error: true });
    }
  }
  function go(next: View, section?: "review") {
    const hash = `#${next}${section ? `/${section}` : ""}`;
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    setView(next);
    setActivity(undefined);
    setMockIndex(undefined);
    setFocus(false);
    window.scrollTo(0, 0);
  }
  function start(next: Activity, from: View = view) {
    if (!ready) {
      setNotice({ text: "Đang mở dữ liệu học tập. Hãy thử lại sau một chút." });
      return;
    }
    go(from);
    setActivity(next);
    setStudyRun((current) => current + 1);
    setSettings(false);
    if ("level" in next) setPracticeLevel(next.level);
  }
  function startDaily(day: number) {
    start({ type: "daily", day, replay: Boolean(progress.days[day]) }, "hom-nay");
  }
  function startQuick(level: Level) {
    const size = profile.minutes === 15 ? 8 : profile.minutes === 20 ? 12 : 16;
    start({ type: "mixed", level, size });
  }
  function nextPractice(replay = false) {
    if (activity && "level" in activity) start({ ...activity, replay });
  }
  function beginMock(level: Level) {
    if (!ready) return;
    start({ type: skills[0].id, level, format: "mock" }, "luyen-section");
    setMockIndex(0);
  }
  function continueMock() {
    if (mockIndex === undefined || !activity || !("level" in activity)) return;
    const next = mockIndex + 1;
    if (next === skills.length) {
      go("luyen-section");
      setNotice({
        text: "Bạn đã hoàn thành phiên luyện tổng hợp! Xem từng bài trong Báo cáo & dữ liệu.",
      });
    } else {
      setMockIndex(next);
      setActivity({ type: skills[next].id, level: activity.level, format: "mock" });
      window.scrollTo(0, 0);
    }
  }
  function saveResult(result: Result, seconds: number) {
    if (!activity) return;
    const date = new Date();
    const attempt: Attempt = {
      ...result,
      id: crypto.randomUUID(),
      date: date.toISOString(),
      seconds,
      level:
        "level" in activity
          ? activity.level
          : (result.diagnostic?.productive[0]?.level ?? profile.level),
      type: activity.type,
      ...("format" in activity && activity.format === "mock" ? { mock: true } : {}),
    };
    setProgress((current) => {
      const review = new Map(current.review.map((item) => {
        const key = questionKey(item.question);
        return [key, { ...item, key }];
      }));
      for (const { question, selected } of result.answers ?? []) {
        if (selected !== question.correct) {
          const key = questionKey(question);
          review.set(key, { key, question, due: dayKey(date), step: 0 });
        }
      }
      return {
        ...current,
        attempts: [attempt, ...current.attempts],
        review: [...review.values()],
        days:
          activity.type === "daily"
            ? { ...current.days, [activity.day]: dayKey(date) }
            : current.days,
      };
    });
  }
  function reviewItem(item: ReviewItem) {
    setProgress((current) => ({
      ...current,
      review: current.review.map((entry) => (entry.key === item.key ? item : entry)),
    }));
  }
  function toggleKnowledge(type: "bookmarks" | "reviewed", id: string) {
    if (!ready) return;
    setProgress((current) => {
      const data = current.knowledge ?? { bookmarks: [], reviewed: [] };
      const items = data[type];
      return {
        ...current,
        knowledge: {
          ...data,
          [type]: items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
        },
      };
    });
  }
  function toggleRest() {
    if (!ready) return;
    const date = dayKey();
    setProgress((current) => ({
      ...current,
      rests: current.rests.includes(date)
        ? current.rests.filter((rest) => rest !== date)
        : [...current.rests, date],
    }));
  }
  async function downloadBackup() {
    setBusy(true);
    try {
      await exportBackup(profile, progress);
      setNotice({ text: "Đã xuất bản sao lưu JSON." });
    } catch {
      setNotice({ text: "Không thể xuất bản sao lưu.", error: true });
    } finally {
      setBusy(false);
    }
  }
  async function selectBackup(file: File) {
    setBusy(true);
    try {
      setBackup(await readBackup(file));
    } catch {
      setNotice({
        text: "Không thể đọc tệp. Hãy chọn bản sao lưu JSON được tạo bởi Bloom English.",
        error: true,
      });
    } finally {
      setBusy(false);
    }
  }
  async function restoreBackup() {
    if (!backup) return;
    setBusy(true);
    try {
      await saveProgress(backup.progress, true);
      lastSaved.current = backup.progress;
      setProgress(backup.progress);
      setBackup(undefined);
      setNotice({ text: "Đã khôi phục tiến độ từ bản sao lưu." });
      updateProfile(backup.profile);
    } catch {
      setNotice({ text: "Không thể ghi bản sao lưu vào trình duyệt.", error: true });
      setBackup(undefined);
    } finally {
      setBusy(false);
    }
  }
  function breakDone() {
    if (!ready) return;
    setProgress((current) =>
      breakMode === "breathing"
        ? { ...current, breaks: current.breaks + 1 }
        : { ...current, games: current.games + 1 },
    );
  }

  return (
    <div
      className={`app-shell ${focus ? "focus-mode" : ""}`}
      data-theme={profile.theme}
      data-motion={profile.motion ? "on" : "off"}
    >
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Đến nội dung chính
      </a>
      <Sidebar view={view} profile={profile} go={go} settings={() => setSettings(true)} />
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="breadcrumbs">
              <span>Không gian học tập</span>
              <ChevronRight size={14} />
              <strong>{pageName}</strong>
              {activity && (
                <>
                  <ChevronRight size={14} />
                  <strong className="breadcrumb-extra">Đang học</strong>
                </>
              )}
            </div>
            <a
              href="#hom-nay"
              className="brand mobile-brand"
              onClick={(e) => {
                e.preventDefault();
                go("hom-nay");
              }}
            >
              <span className="brand-mark">
                <Sprout size={20} />
              </span>
              <strong>Bloom English</strong>
            </a>
            <div className="topbar-actions">
              <button
                type="button"
                className="icon-button motion-control"
                title={profile.motion ? "Tắt hiệu ứng chuyển động" : "Bật hiệu ứng chuyển động"}
                aria-label="Hiệu ứng chuyển động"
                aria-pressed={profile.motion}
                onClick={() => updateProfile({ ...profile, motion: !profile.motion })}
              >
                <Sparkles size={18} strokeWidth={1.75} />
              </button>
              <button
                className="icon-button theme-control"
                title={profile.theme === "night" ? "Bật giao diện sáng" : "Bật giao diện ban đêm"}
                aria-label={
                  profile.theme === "night" ? "Bật giao diện sáng" : "Bật giao diện ban đêm"
                }
                onClick={() =>
                  updateProfile({
                    ...profile,
                    theme: profile.theme === "night" ? "light" : "night",
                  })
                }
              >
                {profile.theme === "night" ? (
                  <Sun size={19} />
                ) : (
                  <Moon size={19} strokeWidth={1.75} />
                )}
              </button>
              <div className="header-divider" />
              <button
                className="avatar"
                aria-label="Mở cài đặt học tập"
                title="Cài đặt học tập"
                onClick={() => setSettings(true)}
              >
                B
              </button>
            </div>
          </div>
        </header>
        <main className="main-content" id="main-content" tabIndex={-1}>
          <Suspense
            fallback={
              <p role="status" className="loading-state">
                Đang mở nội dung học tập…
              </p>
            }
          >
            {activity ? (
              <Study
                key={`${studyRun}-${activity.type}`}
                activity={activity}
                target={profile.level}
                mockIndex={mockIndex}
                onContinue={continueMock}
                focus={focus}
                onFocus={() => setFocus(!focus)}
                onSave={saveResult}
                onExit={() => go(view)}
                onBreak={() => setBreakMode("breathing")}
                onReport={() => go("tien-do")}
                onReview={() => go("tien-do", "review")}
                onNextPractice={nextPractice}
                seen={seen}
                onSeen={markSeen}
              />
            ) : view === "hom-nay" ? (
              <Dashboard
                profile={profile}
                progress={progress}
                onStart={startDaily}
                onQuick={() => startQuick(profile.level)}
                onReview={() => go("tien-do", "review")}
                seen={seen}
                onPlacement={() => start({ type: "placement" }, "hom-nay")}
                go={go}
                onChoose={(skill) => start({ type: skill, level: profile.level }, "luyen-section")}
                settings={() => setSettings(true)}
                onBreak={() => setBreakMode("breathing")}
              />
            ) : view === "luyen-section" ? (
              <Sections
                level={profile.level}
                selected={practiceLevel}
                setSelected={setPracticeLevel}
                progress={progress}
                seen={seen}
                onQuick={startQuick}
                onChoose={(skill, level) => start({ type: skill, level })}
                onMock={beginMock}
                onMockSection={(skill, level) =>
                  start({ type: skill, level, format: "mock" }, "luyen-section")
                }
              />
            ) : view === "kien-thuc" ? (
              <Knowledge
                bookmarks={progress.knowledge?.bookmarks ?? []}
                reviewed={progress.knowledge?.reviewed ?? []}
                onBookmark={(id) => toggleKnowledge("bookmarks", id)}
                onReviewed={(id) => toggleKnowledge("reviewed", id)}
                seen={seen}
                practiceLevel={profile.level}
                onPractice={(theoryId, level) => start({ type: "mixed", level, theoryId, size: 6 })}
              />
            ) : view === "thu-gian" ? (
              <Relax onOpen={setBreakMode} />
            ) : (
              <ProgressPage
                key={profile.level}
                level={profile.level}
                progress={progress}
                onAssessment={() => start({ type: "placement" }, "tien-do")}
                onPractice={(skill, level) => start({ type: skill, level }, "luyen-section")}
                onLesson={startDaily}
                onReview={reviewItem}
                onRest={toggleRest}
                onExport={downloadBackup}
                onImport={selectBackup}
                busy={busy || !ready}
              />
            )}
          </Suspense>
          {!activity && (
            <footer className="footer">
              <ShieldCheck size={15} /> Dữ liệu học tập chỉ được lưu trên thiết bị của bạn.
            </footer>
          )}
        </main>
      </div>
      {ready &&
        welcomePending &&
        view === "hom-nay" &&
        !activity &&
        !settings &&
        !hasLearningHistory(progress) && (
          <Welcome
            profile={profile}
            onFinish={(next, route) => {
              setWelcomePending(false);
              updateProfile(next);
              if (route === "assessment") start({ type: "placement" }, "hom-nay");
            }}
          />
        )}
      {settings && (
        <Settings
          profile={profile}
          onUpdate={updateProfile}
          onClose={() => setSettings(false)}
          onPlacement={() => start({ type: "placement" }, "hom-nay")}
        />
      )}
      {breakMode && (
        <Suspense fallback={null}>
          <BreakDialog
            mode={breakMode}
            onSwitch={activity ? setBreakMode : undefined}
            onClose={() => setBreakMode(undefined)}
            onDone={breakDone}
          />
        </Suspense>
      )}
      {backup && (
        <Dialog
          title="Khôi phục bản sao lưu?"
          onClose={() => {
            if (!busy) setBackup(undefined);
          }}
        >
          <p className="dialog-intro">
            Tệp có {backup.progress.attempts.length} lượt học và{" "}
            {Object.keys(backup.progress.days).length} bài đã hoàn thành. Khôi phục sẽ thay thế cài
            đặt và toàn bộ dữ liệu hiện tại trên thiết bị này.
          </p>
          <div className="end confirm-actions">
            <button
              className="button button-secondary"
              disabled={busy}
              onClick={() => setBackup(undefined)}
            >
              Hủy
            </button>
            <button className="button button-primary" disabled={busy} onClick={restoreBackup}>
              {busy ? "Đang khôi phục…" : "Khôi phục dữ liệu"}
            </button>
          </div>
        </Dialog>
      )}
      {notice && (
        <div
          className={`toast ${notice.error ? "toast-error" : ""}`}
          role={notice.error ? "alert" : "status"}
        >
          <span>{notice.text}</span>
          <button
            className="icon-button"
            aria-label="Đóng thông báo"
            onClick={() => setNotice(undefined)}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
