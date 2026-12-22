import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

interface Props {
  initial: string;
  onSave: (text: string) => void;
  onClose: () => void;
}

export default function CustomTextModal({ initial, onSave, onClose }: Props) {
  const [text, setText] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const save = () => {
    const cleaned = text.replace(/\s+/g, " ").trim();
    if (cleaned) onSave(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-text-title"
        className="w-full max-w-2xl rounded-xl border border-neutral-800 bg-[rgb(28,28,27)] p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="custom-text-title" className="text-lg text-neutral-100">
            Custom text
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-neutral-500 hover:text-neutral-200"
          >
            <X size={18} />
          </button>
        </div>
        <textarea
          ref={ref}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) save();
          }}
          rows={8}
          spellCheck={false}
          placeholder="Paste or write the text you want to practice…"
          className="w-full resize-y rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-neutral-100 outline-hidden placeholder:text-neutral-600 focus:border-[rgb(59,207,161)]/60"
        />
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-neutral-500">
            {wordCount} words · line breaks become spaces
          </span>
          <button
            onClick={save}
            disabled={!wordCount}
            className="rounded-lg bg-[rgb(59,207,161)] px-4 py-2 text-sm font-medium text-neutral-900 transition hover:brightness-110 disabled:opacity-40"
          >
            Save & start <span className="ml-1 opacity-60">ctrl+enter</span>
          </button>
        </div>
      </div>
    </div>
  );
}
