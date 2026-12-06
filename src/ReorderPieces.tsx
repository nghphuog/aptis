import { GripVertical, X } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { useGameSound } from "./GameSound";

type Drag = { item: number; pointer: number; x: number; y: number; zone?: string; over?: number };

export default function ReorderPieces({
  pieces,
  order,
  onChange,
  locked = false,
  compact = false,
}: {
  pieces: readonly string[];
  order: readonly number[];
  onChange: (order: number[]) => void;
  locked?: boolean;
  compact?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag>();
  const play = useGameSound();
  function target(x: number, y: number) {
    const hit = document.elementFromPoint(x, y);
    const zone = hit?.closest<HTMLElement>("[data-order-zone]");
    if (!zone || !root.current?.contains(zone)) return { zone: undefined, over: undefined };
    const piece = hit?.closest<HTMLElement>("[data-order-piece]");
    return {
      zone: zone.dataset.orderZone,
      over: piece ? Number(piece.dataset.orderPiece) : undefined,
    };
  }
  function start(event: PointerEvent<HTMLSpanElement>, item: number) {
    if (locked || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ item, pointer: event.pointerId, x: event.clientX, y: event.clientY });
  }
  function move(event: PointerEvent<HTMLSpanElement>) {
    if (drag?.pointer !== event.pointerId) return;
    const { clientX: x, clientY: y } = event;
    setDrag({ ...drag, x, y, ...target(x, y) });
  }
  function finish(event: PointerEvent<HTMLSpanElement>) {
    if (drag?.pointer !== event.pointerId) return;
    setDrag(undefined);
    const { zone, over } = target(event.clientX, event.clientY);
    if (!zone || over === drag.item) return;
    const next = order.filter((item) => item !== drag.item);
    if (zone === "arranged") {
      const position = over === undefined ? -1 : next.indexOf(over);
      next.splice(position < 0 ? next.length : position, 0, drag.item);
    }
    if (next.length !== order.length || next.some((item, index) => item !== order[index])) {
      play("drop", event.currentTarget);
    }
    onChange(next);
  }
  function renderPiece(item: number, arranged: boolean, position: number) {
    return (
      <div
        className="order-piece"
        key={item}
        data-order-piece={item}
        data-dragging={drag?.item === item || undefined}
        data-drop-before={(drag?.over === item && drag.item !== item) || undefined}
      >
        {!locked && (
          <span
            className="order-grip"
            aria-hidden="true"
            onPointerDown={(event) => start(event, item)}
            onPointerMove={move}
            onPointerUp={finish}
            onPointerCancel={() => setDrag(undefined)}
            onLostPointerCapture={() => setDrag(undefined)}
          >
            <GripVertical size={18} />
          </span>
        )}
        <button
          className="order-piece-button"
          type="button"
          disabled={locked}
          onClick={() =>
            onChange(arranged ? order.filter((index) => index !== item) : [...order, item])
          }
          aria-label={`${arranged ? "Bỏ khỏi thứ tự" : "Thêm vào thứ tự"}. ${pieces[item]}`}
        >
          {!compact && (
            <span className="choice-letter">{arranged ? position + 1 : "ABC"[item]}</span>
          )}
          <span lang="en">{pieces[item]}</span>
          {arranged && !locked && <X className="choice-check" size={15} aria-hidden="true" />}
        </button>
      </div>
    );
  }

  return (
    <div className={`order-question ${compact ? "order-compact" : ""}`} ref={root}>
      <p>
        {locked
          ? "Thứ tự bạn đã chọn"
          : "Kéo tay nắm để đổi thứ tự hoặc bấm từng mảnh để thêm, bỏ."}
      </p>
      <div
        className="order-zone order-chosen"
        role="group"
        aria-label="Đoạn văn của bạn"
        data-order-zone="arranged"
        data-drop-active={drag?.zone === "arranged" || undefined}
      >
        {order.length ? (
          order.map((item, position) => renderPiece(item, true, position))
        ) : (
          <span className="metadata">Thả hoặc thêm các mảnh vào đây</span>
        )}
      </div>
      {!locked && (
        <div
          className="order-zone"
          role="group"
          aria-label="Các mảnh chưa sắp xếp"
          data-order-zone="source"
          data-drop-active={drag?.zone === "source" || undefined}
        >
          {pieces.map((_, item) => (order.includes(item) ? null : renderPiece(item, false, item)))}
        </div>
      )}
      {drag && (
        <span className="order-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          {pieces[drag.item]}
        </span>
      )}
    </div>
  );
}
