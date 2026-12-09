import {
  ArrowDownRight,
  ArrowRight,
  BookOpen,
  LibraryBig,
  ChartNoAxesColumnIncreasing,
  Check,
  ChevronRight,
  ExternalLink,
  Gamepad2,
  GraduationCap,
  Headphones,
  House,
  KeyRound,
  Leaf,
  Moon,
  Settings2,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { levels, skills, type Level, type Skill } from "./content";
import type { BreakMode } from "./Relax";
import type { Activity, Result } from "./Study";
import {
  dayKey,
  emptyProgress,
  exportBackup,
  loadProfile,
  loadProgress,
  readBackup,
  saveProfile,
  saveProgress,
  type Attempt,
  type Profile,
  type Progress,
  type ReviewItem,
} from "./storage";
import { Dialog, IconBox } from "./ui";
import Dashboard from "./Dashboard";
import SectionCards from "./SectionCards";
import { learningHistory, questionKey } from "./learning-history";
import { GameSoundContext, useGameAudio } from "./GameSound";
import type { SpeakingFeedback } from "./speaking-feedback";
import type { WritingFeedback, WritingRevision } from "./writing-feedback";
import { examForm } from "./exam-id";
import { geminiKeyStatus, OpenGeminiSettings } from "./speaking-client";

const ProgressPage = lazy(() => import("./Progress"));
const Relax = lazy(() => import("./Relax"));
const BreakDialog = lazy(() =>
  import("./Relax").then(({ BreakDialog }) => ({ default: BreakDialog })),
);
const Study = lazy(() => import("./Study"));
const AptisExam = lazy(() => import("./AptisExam"));
const Knowledge = lazy(() => import("./Knowledge"));
const EffectsGallery = lazy(() => import("./EffectsGallery"));

const nav = [
  { id: "hom-nay", label: "Hôm nay", short: "Hôm nay", icon: House },
  { id: "luyen-section", label: "Luyện Aptis", short: "Luyện", icon: BookOpen },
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
const logo = `${import.meta.env.BASE_URL}bloom.svg`;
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
  focusGemini,
}: {
  profile: Profile;
  onUpdate: (profile: Profile) => void;
  onClose: () => void;
  onPlacement: () => void;
  focusGemini: boolean;
}) {
  const [draft, setDraft] = useState(profile);
  const keyId = useId();
  const [key, setKey] = useState("");
  const [configured, setConfigured] = useState<boolean>();
  const [problem, setProblem] = useState("");
  const [working, setWorking] = useState(false);
  const readStatus = useRef<AbortController>(null);

  useEffect(() => {
    const controller = new AbortController();
    readStatus.current = controller;
    void geminiKeyStatus("GET", { signal: controller.signal })
      .then(setConfigured)
      .catch(() => {
        if (!controller.signal.aborted) setConfigured(undefined);
      });
    return () => controller.abort();
  }, []);

  async function changeKey(method: "PUT" | "DELETE") {
    readStatus.current?.abort();
    setWorking(true);
    setProblem("");
    try {
      setConfigured(await geminiKeyStatus(method, { key }));
      setKey("");
      return true;
    } catch (cause) {
      setProblem(cause instanceof Error ? cause.message : "Chưa cập nhật được khóa Gemini.");
      return false;
    } finally {
      setWorking(false);
    }
  }

  return (
    <Dialog title="Cài đặt học tập" onClose={() => { if (!working) onClose(); }}>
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
        <button className="text-button settings-test" disabled={working} onClick={onPlacement}>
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
            <Gamepad2 size={17} /> Game mode
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={Boolean(draft.gameMode)}
            onChange={(e) => setDraft({ ...draft, gameMode: e.target.checked })}
          />
        </label>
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
      <fieldset className="settings-field gemini-settings" disabled={working}>
        <legend>Gemini cho Speaking và Writing</legend>
        <div className="between">
          <label className="field-label" htmlFor={keyId}>Khóa Gemini API</label>
          <span className="metadata" role="status">
            {configured === true ? "Đã lưu khóa" : configured === false ? "Chưa thiết lập" : ""}
          </span>
        </div>
        <div className="speaking-key-input">
          <KeyRound size={17} aria-hidden="true" />
          <input
            id={keyId}
            type="password"
            autoComplete="off"
            spellCheck={false}
            maxLength={512}
            value={key}
            onChange={(event) => { setKey(event.target.value); setProblem(""); }}
            placeholder={configured ? "Nhập khóa mới để thay thế" : "Dán khóa từ Google AI Studio"}
            autoFocus={focusGemini}
            aria-describedby={`${keyId}-hint`}
          />
        </div>
        <p className="metadata" id={`${keyId}-hint`}>
          Khóa lưu trong trình duyệt này tối đa 30 ngày. Khi bấm chấm, Bloom gửi bài làm và đề tới
          Google. Với gói miễn phí, Google có thể dùng dữ liệu gửi lên để cải thiện dịch vụ.
        </p>
        <div className="between gemini-settings-actions">
          <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer">
            Lấy khóa Gemini API <ExternalLink size={13} aria-hidden="true" />
          </a>
          {configured && (
            <button type="button" className="text-button" onClick={() => void changeKey("DELETE")}>
              Xóa khóa
            </button>
          )}
        </div>
        {problem && <p role="alert" className="error-text">{problem}</p>}
      </fieldset>
      <div className="end">
        <button
          className="button button-primary"
          type="button"
          disabled={working}
          onClick={async () => {
            if (key.trim() && !(await changeKey("PUT"))) return;
            onUpdate(draft);
            onClose();
          }}
        >
          <Check size={17} /> {working ? "Đang cập nhật…" : "Lưu cài đặt"}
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
        {profile.gameMode ? (
          <span className="brand-mark game-avatar" aria-hidden="true" />
        ) : (
          <img className="brand-mark" src={logo} width="42" height="42" alt="" />
        )}
        <strong>{profile.gameMode ? "Bloom Quest" : "Bloom English"}</strong>
      </a>
      <div className="nav-group">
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
            </a>
          ))}
        </nav>
      </div>
      <div className="sidebar-bottom">
        <button className="goal-card" onClick={settings}>
          <div className="goal-top">
            <Target size={16} />
            <span>Mục tiêu học</span>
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

function Sections({
  level,
  selected,
  setSelected,
  seen,
  onQuick,
  onChoose,
  onMock,
  onMockSection,
  onSampleSection,
}: {
  level: Level;
  selected: Level;
  setSelected: (level: Level) => void;
  seen: ReadonlySet<string>;
  onQuick: (level: Level) => void;
  onChoose: (skill: Skill, level: Level) => void;
  onMock: (level: Level) => void;
  onMockSection: (skill: Skill, level: Level) => void;
  onSampleSection: (skill: Skill, level: Level) => void;
}) {
  return (
    <div className="sections-page">
      <header className="page-heading">
        <h1>Luyện Aptis</h1>
        <p>Luyện từng kỹ năng hoặc làm đề mô phỏng Aptis General.</p>
      </header>
      <div className="surface level-panel">
        <div>
          <h2>Cấp độ luyện tập</h2>
          <p>
            Mục tiêu của bạn là <strong>Aptis {level}</strong>.
          </p>
        </div>
        <div className="level-tabs" role="group" aria-label="Cấp độ luyện tập">
          {levels.map((item) => (
            <button
              className={item === selected ? "level-active" : ""}
              key={item}
              aria-pressed={item === selected}
              type="button"
              onClick={() => setSelected(item)}
            >
              <strong>{item}</strong>
              <span>{levelDescriptions[item]}</span>
            </button>
          ))}
        </div>
      </div>
      <section className="dashboard-section" aria-labelledby="section-skills">
        <div className="section-heading">
          <h2 id="section-skills">Luyện theo kỹ năng · {selected}</h2>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => onQuick(selected)}
          >
            <Sparkles size={17} aria-hidden="true" /> Luyện nhanh
          </button>
        </div>
        <SectionCards
          level={selected}
          seen={seen}
          onChoose={(skill) => onChoose(skill, selected)}
        />
      </section>
      <section className="surface mock-card" aria-labelledby="mock-title">
        <div className="mock-panel">
          <IconBox tone="sage">
            <GraduationCap size={23} />
          </IconBox>
          <div>
            <h2 id="mock-title">Đề mô phỏng Aptis General</h2>
            <p>Đề 01 · 5 hợp phần · 162 phút theo cấu trúc Aptis ESOL General</p>
          </div>
          <button className="button button-primary" type="button" onClick={() => onMock(selected)}>
            Thi tính giờ cả đề <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="mock-choices">
          <span>Thi tính giờ từng hợp phần</span>
          <div className="mock-shortcuts chips" aria-label="Mở một phần mô phỏng">
            {skills.map((item) => (
              <button key={item.id} type="button" onClick={() => onMockSection(item.id, selected)}>
                {item.id === "grammar" ? "Core · 50 câu" : item.name}
              </button>
            ))}
          </div>
        </div>
      </section>
      <details className="transcript exam-samples">
        <summary>Ôn cấu trúc từng hợp phần</summary>
        <p>Làm bộ câu mẫu có giải thích, nghe lại và đối chiếu bài mẫu.</p>
        <div className="chips">
          {skills.map((item) => (
            <button key={item.id} type="button" onClick={() => onSampleSection(item.id, selected)}>
              {item.id === "grammar" ? "Core" : item.name}
            </button>
          ))}
        </div>
      </details>
      <section className="surface listening-resources" aria-labelledby="listening-resource-title">
        <IconBox tone="lilac"><Headphones size={22} /></IconBox>
        <div>
          <h2 id="listening-resource-title">Luyện nghe với bản thu người thật</h2>
          <p>Audio, transcript và bài tập miễn phí từ British Council.</p>
          <div className="listening-resource-links">
            <a className="button button-secondary" href={`https://learnenglish.britishcouncil.org/free-resources/listening/${selected.toLowerCase()}`} target="_blank" rel="noopener noreferrer">
              LearnEnglish {selected} <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a className="button button-secondary" href="https://learnenglish.britishcouncil.org/free-resources/general/audio-zone" target="_blank" rel="noopener noreferrer">
              Audio Zone <ExternalLink size={14} aria-hidden="true" />
            </a>
            <a className="button button-secondary" href="https://www.britishcouncil.org/exam/english/aptis/prepare-general" target="_blank" rel="noopener noreferrer">
              Đề nghe Aptis mẫu <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState(loadProfile);
  const [practiceLevel, setPracticeLevel] = useState(profile.level);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const lastSaved = useRef<Progress>(emptyProgress);
  const [view, setView] = useState<View>(locationView);
  const [activity, setActivity] = useState<Activity>();
  const [studyRun, setStudyRun] = useState(0);
  const [mockIndex, setMockIndex] = useState<number>();
  const [focus, setFocus] = useState(false);
  const [settings, setSettings] = useState<boolean | "gemini">(false);
  const openGeminiSettings = useCallback(() => setSettings("gemini"), []);
  const [showEffects, setShowEffects] = useState(false);
  const [breakMode, setBreakMode] = useState<BreakMode>();
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [busy, setBusy] = useState(false);
  const [backup, setBackup] = useState<{ profile: Profile; progress: Progress }>();
  const gameMode = Boolean(profile.gameMode);
  const gameSound = gameMode && Boolean(profile.gameSound);
  const isExam = activity && "format" in activity && activity.format === "exam";
  const quiet =
    isExam ||
    activity?.type === "speaking" ||
    activity?.type === "listening" ||
    activity?.type === "placement" ||
    (!!activity && "format" in activity && activity.format === "mock");
  const gameHome = view === "hom-nay" && !activity && !settings && !showEffects && !breakMode && !backup;
  const { play, unlock, startMusic } = useGameAudio(gameSound, quiet, gameHome);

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
    setProgress((current) =>
      current.seen?.includes(key) ? current : { ...current, seen: [...(current.seen ?? []), key] },
    );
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
    start({ type: skills[0].id, level, format: "exam" }, "luyen-section");
    setMockIndex(0);
  }
  function continueMock() {
    if (mockIndex === undefined || !activity || !("level" in activity)) return;
    const next = mockIndex + 1;
    if (next === skills.length) {
      go("luyen-section");
      setNotice({
        text: "Đã hoàn thành đề. Bạn có thể xem các hợp phần trong Báo cáo & dữ liệu.",
      });
    } else {
      setMockIndex(next);
      setActivity({ type: skills[next].id, level: activity.level, format: "exam" });
      window.scrollTo(0, 0);
    }
  }
  function saveResult(result: Result, seconds: number) {
    if (!activity) return;
    if (!isExam) play("finish");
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
      ...("format" in activity && activity.format ? { mock: true } : {}),
      ...(isExam ? { examForm } : {}),
    };
    setProgress((current) => {
      const review = new Map(
        current.review.map((item) => {
          const key = questionKey(item.question);
          return [key, { ...item, key }];
        }),
      );
      for (const { question, selected } of result.answers ?? []) {
        if (selected >= 0 && selected !== question.correct) {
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
    return attempt.id;
  }
  function saveSpeakingFeedback(attemptId: string, speakingFeedback: SpeakingFeedback) {
    setProgress((current) => ({
      ...current,
      attempts: current.attempts.map((attempt) => attempt.id === attemptId ? { ...attempt, speakingFeedback } : attempt),
    }));
  }
  function saveWritingFeedback(attemptId: string, writingFeedback: WritingFeedback) {
    setProgress((current) => ({
      ...current,
      attempts: current.attempts.map((attempt) => attempt.id === attemptId ? { ...attempt, writingFeedback } : attempt),
    }));
  }
  function saveWritingRevision(attemptId: string, writingRevision: WritingRevision) {
    setProgress((current) => ({
      ...current,
      attempts: current.attempts.map((attempt) => attempt.id === attemptId ? { ...attempt, writingRevision } : attempt),
    }));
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

  function playInterfaceSound(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    const control = event.target.closest("button:not(:disabled), a[href], summary");
    if (!control || control.hasAttribute("data-game-silent")) return;
    if (gameHome) startMusic();
    play("tap", control);
  }

  const shell = (
    <div
      className={`app-shell ${focus ? "focus-mode" : ""}`}
      data-theme={profile.theme}
      data-motion={profile.motion ? "on" : "off"}
      data-game={gameMode ? "on" : "off"}
      onClickCapture={gameSound ? playInterfaceSound : undefined}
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
              {gameMode ? (
                <span className="brand-mark game-avatar" aria-hidden="true" />
              ) : (
                <img className="brand-mark" src={logo} width="36" height="36" alt="" />
              )}
              <strong>{gameMode ? "Bloom Quest" : "Bloom English"}</strong>
            </a>
            <div className="topbar-actions">
              <button
                type="button"
                className="button game-toggle"
                title={gameMode ? "Thoát Game mode" : "Bật Game mode"}
                aria-label="Game mode"
                aria-pressed={gameMode}
                data-game-silent=""
                onClick={() => updateProfile({ ...profile, gameMode: !gameMode })}
              >
                <Gamepad2 size={19} aria-hidden="true" />
                <span className="game-toggle-label">
                  Game<span className="game-toggle-tail"> mode</span>
                </span>
              </button>
              {gameMode && (
                <button
                  type="button"
                  className="icon-button game-audio-control"
                  title={gameSound ? "Tắt âm thanh game" : "Bật âm thanh game"}
                  aria-label="Âm thanh game"
                  aria-pressed={gameSound}
                  data-game-silent=""
                  onClick={() => {
                    if (!gameSound && !quiet) {
                      unlock();
                      if (gameHome) startMusic();
                    }
                    updateProfile({ ...profile, gameSound: !gameSound });
                  }}
                >
                  {gameSound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
              )}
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
              {!gameMode && (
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
              )}
              <button
                type="button"
                className="icon-button topbar-settings"
                aria-label="Mở cài đặt học tập"
                title="Cài đặt học tập"
                onClick={() => setSettings(true)}
              >
                <Settings2 size={19} aria-hidden="true" />
              </button>
            </div>
          </div>
        </header>
        <main
          className={activity ? "main-content study-content" : "main-content"}
          id="main-content"
          tabIndex={-1}
        >
          <Suspense
            fallback={
              <p role="status" className="loading-state">
                Đang mở nội dung học tập…
              </p>
            }
          >
            {activity && isExam && "level" in activity && "format" in activity ? (
              <AptisExam
                key={`exam-${studyRun}-${activity.type}`}
                skill={activity.type}
                level={activity.level}
                position={mockIndex}
                onSave={saveResult}
                onContinue={mockIndex === undefined ? () => go("luyen-section") : continueMock}
                onExit={() => go("luyen-section")}
                onSeen={markSeen}
              />
            ) : activity ? (
              <Study
                key={`${studyRun}-${activity.type}`}
                activity={activity}
                target={profile.level}
                mockIndex={mockIndex}
                onContinue={continueMock}
                focus={focus}
                onFocus={() => setFocus(!focus)}
                onSave={saveResult}
                onSpeakingFeedback={saveSpeakingFeedback}
                onWritingFeedback={saveWritingFeedback}
                onExit={() => go(view)}
                onBreak={() => setBreakMode("breathing")}
                onReport={() => go("tien-do")}
                onReview={() => go("tien-do", "review")}
                onNextPractice={nextPractice}
                seen={seen}
                onSeen={markSeen}
                gameMode={gameMode}
                motion={profile.motion}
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
                onReport={() => go("tien-do")}
                onSections={() => go("luyen-section")}
                onChoose={(skill) => start({ type: skill, level: profile.level }, "luyen-section")}
                onSettings={() => setSettings(true)}
                onTopic={(theoryId) =>
                  start({ type: "mixed", level: profile.level, theoryId, size: 6 })
                }
                onBreak={() => setBreakMode("breathing")}
                onEffects={() => setShowEffects(true)}
              />
            ) : view === "luyen-section" ? (
              <Sections
                level={profile.level}
                selected={practiceLevel}
                setSelected={setPracticeLevel}
                seen={seen}
                onQuick={startQuick}
                onChoose={(skill, level) => start({ type: skill, level })}
                onMock={beginMock}
                onMockSection={(skill, level) =>
                  start({ type: skill, level, format: "exam" }, "luyen-section")
                }
                onSampleSection={(skill, level) =>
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
                onSpeakingFeedback={saveSpeakingFeedback}
                onWritingFeedback={saveWritingFeedback}
                onWritingRevision={saveWritingRevision}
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
              <ShieldCheck size={15} /> Bloom lưu tiến độ học trên thiết bị của bạn.
            </footer>
          )}
        </main>
      </div>
      {settings && (
        <Settings
          profile={profile}
          focusGemini={settings === "gemini"}
          onUpdate={updateProfile}
          onClose={() => setSettings(false)}
          onPlacement={() => start({ type: "placement" }, "hom-nay")}
        />
      )}
      {showEffects && (
        <Suspense fallback={<Dialog title="Kho hiệu ứng PixelFX" onClose={() => setShowEffects(false)}>
          <p role="status">Đang tải thư viện hiệu ứng…</p>
        </Dialog>}>
          <EffectsGallery motion={profile.motion} onClose={() => setShowEffects(false)} />
        </Suspense>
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
  return (
    <GameSoundContext.Provider value={play}>
      <OpenGeminiSettings.Provider value={openGeminiSettings}>{shell}</OpenGeminiSettings.Provider>
    </GameSoundContext.Provider>
  );
}
