import type { InputHTMLAttributes, Ref } from "react";
import { TYPING_INPUT_ID } from "../types";

/** The invisible input that receives typing. WordsDisplay is its label. */
export default function TypingInput({
  inputRef,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { inputRef: Ref<HTMLInputElement> }) {
  return (
    <input
      ref={inputRef}
      id={TYPING_INPUT_ID}
      aria-label="Typing input"
      autoComplete="off"
      autoCapitalize="off"
      autoCorrect="off"
      spellCheck={false}
      onPaste={(e) => e.preventDefault()}
      className="absolute top-0 left-0 size-px opacity-0"
      {...props}
    />
  );
}
