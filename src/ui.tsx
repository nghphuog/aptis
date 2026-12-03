import { BookOpen, Headphones, Languages, Mic, PenLine, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { Skill } from "./content";

export const skillIcons = {
  grammar: Languages,
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
} satisfies Record<Skill, typeof BookOpen>;
export const deskImage = `${import.meta.env.BASE_URL}images/bloom-desk.webp`;

export function IconBox({
  tone,
  children,
  small = false,
}: {
  tone: string;
  children: ReactNode;
  small?: boolean;
}) {
  return (
    <span aria-hidden="true" className={`icon-box tone-${tone}${small ? " icon-box-small" : ""}`}>
      {children}
    </span>
  );
}

export function Dialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-header">
        <h2>{title}</h2>
        <button type="button" className="icon-button" aria-label="Đóng" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
