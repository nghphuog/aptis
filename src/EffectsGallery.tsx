import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { Play, Search, Sparkles, Square } from "lucide-react";
import type { Effect } from "pixelfx";
import PixelEffect, { useQuestMotion } from "./PixelEffect";
import catalog from "./pixelfx-catalog.json";
import { Dialog } from "./ui";

const modules = import.meta.glob<Effect>("/node_modules/pixelfx/src/fx/*/[!_]*.js");
const entries = catalog.entries as [id: string, name: string, tags: string[]][];
const labels: Record<string, string> = {
  arcane: "Phép thuật",
  critters: "Sinh vật",
  explosions: "Vụ nổ",
  fire: "Lửa",
  holy: "Ánh sáng",
  ice: "Băng",
  impacts: "Va chạm",
  lightning: "Sét",
  melee: "Cận chiến",
  moves: "Chiêu thức",
  nature: "Thiên nhiên",
  pickups: "Vật phẩm",
  projectiles: "Đạn và luồng sáng",
  scifi: "Viễn tưởng",
  shadow: "Bóng tối",
  spawn: "Xuất hiện & biến mất",
  status: "Trạng thái",
  transitions: "Chuyển cảnh",
  ui: "Giao diện",
  water: "Nước",
  weather: "Thời tiết",
};

export default function EffectsGallery({
  onClose,
  motion,
}: {
  onClose: () => void;
  motion: boolean;
}) {
  const filterId = useId();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("nature/healing-bloom");
  const [playing, setPlaying] = useState(false);
  const [restart, setRestart] = useState(0);
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState<{ id: string; effect: Effect }>();
  const animate = useQuestMotion(motion);
  const onError = useCallback(() => setError(true), []);
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return entries.filter(([id, name, tags]) => {
      const group = id.split("/")[0];
      return (
        (!category || group === category) &&
        (!search ||
          [id, labels[group], name, ...tags].some((value) =>
            value?.toLocaleLowerCase().includes(search),
          ))
      );
    });
  }, [category, query]);
  const current = filtered.find(([id]) => id === selected) ?? filtered[0];
  const id = current?.[0];
  const effect = id === loaded?.id ? loaded?.effect : undefined;
  const meta = effect?.meta;

  useEffect(() => {
    if (!id) return;
    let active = true;
    const load = modules[`/node_modules/pixelfx/src/fx/${id}.js`];
    if (!load) {
      setError(true);
      return;
    }
    load()
      .then((result) => {
        if (active) setLoaded({ id, effect: result });
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [id]);

  function stopPreview() {
    setPlaying(false);
    setError(false);
  }

  return (
    <Dialog title="Kho hiệu ứng PixelFX" onClose={onClose}>
      <div className="fx-gallery" data-game-quiet="">
        <div className="fx-filters">
          <label>
            <span>
              <Search size={13} aria-hidden="true" /> Tìm hiệu ứng
            </span>
            <input
              type="search"
              value={query}
              placeholder="Tên hoặc từ khóa"
              onChange={(event) => {
                setQuery(event.target.value);
                stopPreview();
              }}
            />
          </label>
          <label>
            <span id={`${filterId}-category`}>Nhóm hiệu ứng</span>
            <select
              aria-labelledby={`${filterId}-category`}
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                stopPreview();
              }}
            >
              <option value="">Tất cả nhóm</option>
              {catalog.categories.map(({ id, name }) => (
                <option key={id} value={id}>
                  {labels[id] ?? name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="metadata" role="status">
          {filtered.length}/{entries.length} hiệu ứng
        </p>
        {current ? (
          <>
            <label>
              <span id={`${filterId}-effect`}>Hiệu ứng</span>
              <select
                aria-labelledby={`${filterId}-effect`}
                value={current[0]}
                onChange={(event) => {
                  setSelected(event.target.value);
                  stopPreview();
                }}
              >
                {filtered.map(([id, name]) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <div className="fx-preview">
              {effect ? (
                <div className="fx-preview-frame" role="img" aria-label={`Xem trước ${current[1]}`}>
                  <PixelEffect
                    preview={effect}
                    animate={playing && animate}
                    restart={restart}
                    onError={onError}
                  />
                </div>
              ) : (
                !error && (
                  <p role="status" className="metadata">
                    Đang tải hiệu ứng…
                  </p>
                )
              )}
            </div>
            <div className="between fx-actions">
              <span className="metadata" lang="en">
                <Sparkles size={14} aria-hidden="true" /> {current[1]}
              </span>
              {animate ? (
                <div className="fx-preview-buttons">
                  {playing && (
                    <button type="button" className="button button-secondary" onClick={stopPreview}>
                      <Square size={14} /> Dừng
                    </button>
                  )}
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={!effect}
                    onClick={() => {
                      setError(false);
                      setPlaying(true);
                      setRestart((value) => value + 1);
                    }}
                  >
                    <Play size={15} /> {playing ? "Phát lại" : "Phát hiệu ứng"}
                  </button>
                </div>
              ) : (
                <small className="metadata">Xem ảnh tĩnh · Đang giảm chuyển động</small>
              )}
            </div>
            {meta?.desc && (
              <p className="metadata" lang="en">
                {meta.desc}
              </p>
            )}
            {error && (
              <p role="status">Không thể hiển thị hiệu ứng. Bạn có thể chọn hiệu ứng khác.</p>
            )}
          </>
        ) : (
          <p>Không tìm thấy hiệu ứng phù hợp.</p>
        )}
      </div>
    </Dialog>
  );
}
