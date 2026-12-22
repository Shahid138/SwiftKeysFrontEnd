import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { MousePointerClick } from "lucide-react";
import type { Status } from "../engine";

interface WordProps {
  target: string;
  typed?: string;
  past: boolean;
}

const Word = memo(function Word({ target, typed, past }: WordProps) {
  const wrong = past && typed !== target;
  const extras = typed && typed.length > target.length ? typed.slice(target.length) : "";

  return (
    <span
      className={`word mr-[0.55em] inline-block whitespace-nowrap ${
        wrong ? "underline decoration-red-500/70 decoration-2 underline-offset-[6px]" : ""
      }`}
    >
      {target.split("").map((ch, j) => {
        let cls = "text-neutral-600";
        if (typed !== undefined && j < typed.length) {
          cls = typed[j] === ch ? "text-neutral-100" : "text-red-500";
        }
        return (
          <span key={j} className={`transition-colors duration-75 ${cls}`}>
            {ch}
          </span>
        );
      })}
      {extras.split("").map((ch, j) => (
        <span key={`x${j}`} className="text-red-800">
          {ch}
        </span>
      ))}
    </span>
  );
});

interface Props {
  words: string[];
  typed: string[];
  input: string;
  status: Status;
  focused: boolean;
  smoothCaret: boolean;
  onFocusRequest: () => void;
}

const LINES = 3;

export default function WordsDisplay({
  words,
  typed,
  input,
  status,
  focused,
  smoothCaret,
  onFocusRequest,
}: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const activeIndex = typed.length;

  const layout = useCallback(() => {
    const inner = innerRef.current;
    const caret = caretRef.current;
    const viewport = viewportRef.current;
    if (!inner || !caret || !viewport) return;

    const wordEl = inner.children[Math.min(activeIndex, words.length - 1)] as
      HTMLElement | undefined;
    if (!wordEl) return;
    const lineHeight = wordEl.offsetHeight;
    viewport.style.height = `${lineHeight * LINES}px`;

    // Keep the active line as the second visible line.
    const offset = Math.max(0, wordEl.offsetTop - lineHeight);
    inner.style.transform = `translateY(${-offset}px)`;

    const letters = wordEl.children;
    const idx = activeIndex >= words.length ? letters.length : input.length;
    let left: number;
    if (idx < letters.length) {
      left = (letters[idx] as HTMLElement).offsetLeft;
    } else {
      const last = letters[letters.length - 1] as HTMLElement;
      left = last.offsetLeft + last.offsetWidth;
    }
    caret.style.transform = `translate(${left - 1}px, ${wordEl.offsetTop + lineHeight * 0.18}px)`;
    caret.style.height = `${lineHeight * 0.64}px`;
  }, [activeIndex, input, words.length]);

  useLayoutEffect(layout, [layout, words]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => layout());
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout]);

  const blurred = !focused && status !== "finished";

  return (
    <div className="relative" onClick={onFocusRequest}>
      <div
        ref={viewportRef}
        className={`relative cursor-text select-none overflow-hidden transition-[filter,opacity] duration-200 ${
          blurred ? "opacity-40 blur-[5px]" : ""
        }`}
        style={{ height: "7.8rem" }}
      >
        <div
          ref={innerRef}
          className="relative flex flex-wrap font-atkinson text-[1.6rem] leading-[2.6rem] tracking-wide transition-transform duration-150 ease-out"
        >
          {words.map((w, i) => (
            <Word
              key={i}
              target={w}
              typed={i < activeIndex ? typed[i] : i === activeIndex ? input : undefined}
              past={i < activeIndex}
            />
          ))}
          <div
            ref={caretRef}
            aria-hidden
            className={`pointer-events-none absolute left-0 top-0 w-[3px] rounded-full bg-[rgb(59,207,161)] ${
              status === "idle" ? "animate-caret-blink" : ""
            } ${status === "finished" || !focused ? "opacity-0" : ""}`}
            style={{
              transition: smoothCaret ? "transform 100ms ease-out" : "none",
            }}
          />
        </div>
      </div>

      {blurred && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 text-neutral-300">
          <MousePointerClick size={18} />
          <span>Click here or press any key to focus</span>
        </div>
      )}
    </div>
  );
}
