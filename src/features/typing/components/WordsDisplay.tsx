import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import clsx from "clsx";
import type { Status } from "../engine";
import { TYPING_INPUT_ID } from "../types";

const LINE_HEIGHT = 54; // --sk-leading-typing

const PENDING = "text-sk-ink-pending";
const RIGHT = "font-medium text-sk-ink";
const WRONG = "text-sk-ink-error underline decoration-3 underline-offset-[7px]";

interface WordProps {
  target: string;
  typed?: string;
  past: boolean;
}

const Word = memo(function Word({ target, typed, past }: WordProps) {
  const length = Math.max(target.length, typed?.length ?? 0);
  const letters = Array.from({ length }, (_, i) => {
    const typedHere = typed !== undefined && i < typed.length;
    const look = typedHere
      ? typed[i] === target[i]
        ? RIGHT
        : WRONG
      : past // skipped letters
        ? WRONG
        : PENDING;
    return (
      <span key={i} className={look}>
        {target[i] ?? typed?.[i]}
      </span>
    );
  });

  return (
    <span className="inline-block whitespace-pre">
      {letters}
      <span className={past && typed !== target ? WRONG : undefined}> </span>
    </span>
  );
});

interface Props {
  words: string[];
  typed: string[];
  input: string;
  status: Status;
  smoothCaret: boolean;
}

/** Three lines of text with a caret. The current line stays second. */
export default function WordsDisplay({ words, typed, input, status, smoothCaret }: Props) {
  const innerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const activeIndex = typed.length;

  const layout = useCallback(() => {
    const inner = innerRef.current;
    const caret = caretRef.current;
    const word = inner?.children[Math.min(activeIndex, words.length - 1)];
    if (!inner || !caret || !word) return;

    // The span after the last letter is the space, so there is always one to sit on.
    const at = activeIndex >= words.length ? word.children.length - 1 : input.length;
    const letter = word.children[Math.min(at, word.children.length - 1)] as HTMLElement;
    const line = Math.floor((letter.offsetTop + 2) / LINE_HEIGHT);

    inner.style.transform = `translateY(${-Math.max(0, line - 1) * LINE_HEIGHT}px)`;
    caret.style.transform = `translate(${letter.offsetLeft - 1}px, ${line * LINE_HEIGHT}px)`;
  }, [activeIndex, input, words.length]);

  useLayoutEffect(layout, [layout, words]);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(layout);
    observer.observe(el);
    void document.fonts.ready.then(layout);
    return () => observer.disconnect();
  }, [layout]);

  return (
    <label
      htmlFor={TYPING_INPUT_ID}
      className="relative block h-[162px] cursor-text overflow-hidden text-sk-typing select-none max-sk:text-[26px]"
    >
      <div
        ref={innerRef}
        className="relative transition-transform duration-(--sk-duration-line) ease-sk-settle"
      >
        {words.map((word, i) => (
          <Word
            key={i}
            target={word}
            typed={i < activeIndex ? typed[i] : i === activeIndex ? input : undefined}
            past={i < activeIndex}
          />
        ))}
        <span
          ref={caretRef}
          aria-hidden="true"
          className={clsx(
            "absolute top-2 left-0 h-[38px] w-1 rounded-xs bg-sk-ink",
            smoothCaret && "transition-transform duration-(--sk-duration-caret) ease-sk-out",
            status === "idle" && "animate-sk-blink"
          )}
        />
      </div>
    </label>
  );
}
