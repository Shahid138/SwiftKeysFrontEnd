import { useState, type ChangeEvent, type Dispatch, type KeyboardEvent } from "react";
import type { EngineAction, EngineState } from "./engine";
import { playClick } from "./sound";

interface Options {
  state: EngineState;
  dispatch: Dispatch<EngineAction>;
  sound: boolean;
  /** Called for every key, to show it on the keyboard. */
  onPress?: (char: string, ok: boolean) => void;
  disabled?: boolean;
}

/** Connects the hidden text input to the typing engine. */
export function useTypingInput({ state, dispatch, sound, onPress, disabled }: Options) {
  const [focused, setFocused] = useState(false);

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (disabled || state.status === "finished") return;
    const { value } = e.target;
    if (value.length > state.input.length) {
      const char = value[value.length - 1];
      const target = state.words[state.typed.length] ?? "";
      const ok = char === " " ? state.input === target : char === target[value.length - 1];
      if (sound) playClick(!ok);
      onPress?.(char, ok);
    } else {
      onPress?.("back", true);
    }
    dispatch({ type: "input", value, now: performance.now() });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled || e.key !== "Backspace" || state.input !== "") return;
    e.preventDefault();
    onPress?.("back", true);
    dispatch({ type: "backspaceWord", clear: e.ctrlKey || e.altKey || e.metaKey });
  };

  return {
    focused,
    inputProps: {
      value: state.input,
      onChange,
      onKeyDown,
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
    },
  };
}
