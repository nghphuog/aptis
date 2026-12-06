import {
  ArrowRight,
  BookOpen,
  Bookmark,
  BookMarked,
  Check,
  ChevronRight,
  Compass,
  Languages,
  LibraryBig,
  Search,
} from "lucide-react";
import { useState } from "react";
import { levels, type Level } from "./content";
import { getKnowledge, knowledge, type Chapter, type KnowledgeEntry } from "./knowledge-data";
import { Dialog, IconBox } from "./ui";
import { availableQuestions } from "./practice-bank";

const chapters = {
  grammar: {
    label: "Ngữ pháp",
    description: "Từ thì cơ bản đến đảo ngữ và cấu trúc nhấn mạnh.",
    icon: BookOpen,
    tone: "sage",
  },
  words: {
    label: "Từ vựng & cụm từ",
    description: "Học theo cụm, có phiên âm và ví dụ.",
    icon: Languages,
    tone: "amber",
  },
  strategy: {
    label: "Chiến thuật Aptis",
    description: "Nhận diện bẫy và xử lý từng dạng bài.",
    icon: Compass,
    tone: "lilac",
  },
};

function Article({ item }: { item: KnowledgeEntry }) {
  return (
    <div className="theory-article">
      <div className="theory-rules">
        <div>
          <strong>Quy tắc & cách áp dụng</strong>
          <p>{item.rule}</p>
        </div>
        <div>
          <strong>Dấu hiệu nhận biết</strong>
          <p>{item.signal}</p>
        </div>
      </div>
      <p className="theory-example" lang="en">
        {item.example}
      </p>
      <p className="theory-trap">
        <strong>Bẫy thường gặp</strong> {item.trap}
      </p>
      {item.words && (
        <div className="vocab-table" role="region" aria-label="Bảng từ vựng" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Từ & phiên âm</th>
                <th>Nghĩa</th>
                <th>Cụm từ & ví dụ</th>
              </tr>
            </thead>
            <tbody>
              {item.words.map(([word, ipa, kind, meaning, combo, example]) => (
                <tr key={word}>
                  <th scope="row">
                    <span lang="en">{word}</span>
                    <small>
                      {ipa} · {kind}
                    </small>
                  </th>
                  <td>{meaning}</td>
                  <td lang="en">
                    <strong>{combo}</strong>
                    <small>{example}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function TheoryLink({
  id,
  label = "Xem lại lý thuyết liên quan",
  hint,
}: {
  id: string;
  label?: string;
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  const item = getKnowledge(id);
  if (!item) return null;
  return (
    <>
      <button
        type="button"
        className={hint ? "button button-secondary question-help" : "text-button theory-link"}
        onClick={() => setOpen(true)}
      >
        <BookOpen size={15} /> {label} <ArrowRight size={14} />
      </button>
      {open && (
        <Dialog title={item.title} onClose={() => setOpen(false)}>
          <p className="metadata">
            {chapters[item.chapter].label} · {item.level}
          </p>
          {hint && (
            <div className="question-hint">
              <strong>Gợi ý cách làm</strong>
              <p>{hint}</p>
            </div>
          )}
          <Article item={item} />
          {hint && <div className="end"><button className="button button-primary" onClick={() => setOpen(false)}>Quay lại câu hỏi</button></div>}
        </Dialog>
      )}
    </>
  );
}

const normalize = (value: string) =>
  value
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export default function Knowledge({
  bookmarks,
  reviewed,
  onBookmark,
  onReviewed,
  seen,
  practiceLevel,
  onPractice,
}: {
  bookmarks: string[];
  reviewed: string[];
  onBookmark: (id: string) => void;
  onReviewed: (id: string) => void;
  seen: ReadonlySet<string>;
  practiceLevel: Level;
  onPractice: (id: string, level: Level) => void;
}) {
  const [chapter, setChapter] = useState<Chapter | "all" | "saved">("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [query, setQuery] = useState("");
  const exerciseLevel = level === "all" ? practiceLevel : level;
  const counts = new Map<string, number>();
  for (const question of availableQuestions({ skill: "mixed", level: exerciseLevel, seen })) {
    const id = question.meta!.linkedTheoryId;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  const results = knowledge.filter((item) => {
    const haystack = normalize(
      [item.title, item.topic, item.rule, item.example, ...(item.words?.flat() ?? [])].join(" "),
    );
    return (
      (chapter === "all" ||
        (chapter === "saved" ? bookmarks.includes(item.id) : chapter === item.chapter)) &&
      (level === "all" || item.level === level) &&
      terms.every((term) => haystack.includes(term))
    );
  });
  return (
    <>
      <header className="page-heading">
        <h1>Kiến thức</h1>
        <p>Tra ngữ pháp, cụm từ và chiến thuật làm bài Aptis.</p>
      </header>
      <section className="knowledge-hero" aria-labelledby="knowledge-search-title">
        <div>
          <h2 id="knowledge-search-title">Tra cứu chủ điểm</h2>
          <label className="knowledge-search">
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              placeholder="Tìm “đảo ngữ”, “borrow”, “Reading”…"
              aria-label="Tìm trong kiến thức"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="chips knowledge-queries" aria-label="Từ khóa gợi ý">
            {["Câu điều kiện", "Reading", "Writing"].map((term) => (
              <button
                type="button"
                key={term}
                aria-pressed={query === term}
                className={query === term ? "chip-active" : ""}
                onClick={() => {
                  setChapter("all");
                  setLevel("all");
                  setQuery(query === term ? "" : term);
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="knowledge-layout">
        <aside className="knowledge-menu surface" aria-label="Danh mục kiến thức">
          <button
            className={chapter === "all" ? "knowledge-active" : ""}
            aria-pressed={chapter === "all"}
            onClick={() => setChapter("all")}
          >
            <LibraryBig size={17} /> Tất cả <small>{knowledge.length}</small>
          </button>
          {(Object.keys(chapters) as Chapter[]).map((key) => {
            const item = chapters[key];
            return (
              <button
                className={chapter === key ? "knowledge-active" : ""}
                aria-pressed={chapter === key}
                onClick={() => setChapter(key)}
                key={key}
              >
                <item.icon size={17} />
                {item.label}
                <small>{knowledge.filter((record) => record.chapter === key).length}</small>
              </button>
            );
          })}
          <button
            className={chapter === "saved" ? "knowledge-active" : ""}
            aria-pressed={chapter === "saved"}
            onClick={() => setChapter("saved")}
          >
            <Bookmark size={17} /> Đã đánh dấu <small>{bookmarks.length}</small>
          </button>
        </aside>
        <section aria-label="Chủ điểm kiến thức">
          <div className="between knowledge-toolbar">
            <span className="metadata" role="status">
              {results.length} chủ điểm · {reviewed.length} đã ôn
            </span>
            <div className="chips" aria-label="Lọc cấp độ">
              {(["all", ...levels] as const).map((item) => (
                <button
                  key={item}
                  className={level === item ? "chip-active" : ""}
                  aria-pressed={level === item}
                  onClick={() => setLevel(item)}
                >
                  {item === "all" ? "Mọi mức" : item}
                </button>
              ))}
            </div>
          </div>
          <div className="knowledge-list">
            {results.map((item) => {
              const category = chapters[item.chapter];
              return (
                <details className="surface knowledge-card" key={item.id}>
                  <summary>
                    <IconBox tone={category.tone} small>
                      <category.icon size={19} />
                    </IconBox>
                    <span className="knowledge-title">
                      <strong>{item.title}</strong>
                      <small>
                        {category.label} · {item.topic}
                      </small>
                    </span>
                    {reviewed.includes(item.id) && (
                      <Check className="reviewed-check" size={16} aria-label="Đã ôn" />
                    )}
                    <span className="tag">{item.level}</span>
                    <ChevronRight className="detail-chevron" size={16} />
                  </summary>
                  <div className="knowledge-details">
                    <Article item={item} />
                    <div className="knowledge-actions">
                      {counts.has(item.id) && (
                        <button className="button button-primary" onClick={() => onPractice(item.id, exerciseLevel)}>
                          Luyện chủ điểm · {counts.get(item.id)} câu mới
                        </button>
                      )}
                      <button
                        className="button button-secondary"
                        aria-pressed={bookmarks.includes(item.id)}
                        onClick={() => onBookmark(item.id)}
                      >
                        <Bookmark size={15} />
                        {bookmarks.includes(item.id) ? "Bỏ đánh dấu" : "Đánh dấu"}
                      </button>
                      <button
                        className="button button-secondary"
                        aria-pressed={reviewed.includes(item.id)}
                        onClick={() => onReviewed(item.id)}
                      >
                        <Check size={15} />
                        {reviewed.includes(item.id) ? "Đã ôn · hoàn tác" : "Đánh dấu đã ôn"}
                      </button>
                    </div>
                  </div>
                </details>
              );
            })}
            {!results.length && (
              <div className="surface empty-state">
                <BookMarked size={25} />
                <strong>
                  {chapter === "saved" && !bookmarks.length
                    ? "Chưa đánh dấu chủ điểm nào"
                    : "Không tìm thấy chủ điểm phù hợp"}
                </strong>
                <p>Thử đổi danh mục, cấp độ hoặc từ khóa.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
