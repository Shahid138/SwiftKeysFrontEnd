import { useCallback, useEffect, useRef, useState } from "react";
import type { PressedKey } from "./Keyboard";
import { keyFor } from "./layout";

const HOLD_MS = 110;

/** Shows a key as pressed for a moment. */
export function usePressedKey() {
  const [pressed, setPressed] = useState<PressedKey | null>(null);
  const timer = useRef<number>(undefined);

  const press = useCallback((char: string, ok = true) => {
    window.clearTimeout(timer.current);
    setPressed({ key: keyFor(char), ok });
    timer.current = window.setTimeout(() => setPressed(null), HOLD_MS);
  }, []);

  const release = useCallback(() => {
    window.clearTimeout(timer.current);
    setPressed(null);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { pressed, press, release };
}
