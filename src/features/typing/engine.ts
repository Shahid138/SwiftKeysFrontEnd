import type { CommitEvent, KeyEvent } from "./types";

export type Status = "idle" | "running" | "finished";

export const MAX_EXTRA_CHARS = 10;

export interface EngineState {
  words: string[];
  source?: string;
  typed: string[]; // committed words
  input: string; // current word in progress
  status: Status;
  startedAt: number | null;
  endedAt: number | null;
  now: number;
  timeLimit: number | null; // seconds, only in time mode
  strict: boolean; // races: a word can only be committed once it is right
  keyLog: KeyEvent[];
  commitLog: CommitEvent[];
}

export type EngineAction =
  | { type: "reset"; words: string[]; source?: string; timeLimit: number | null; strict?: boolean }
  | { type: "start"; now: number }
  | { type: "append"; words: string[] }
  | { type: "input"; value: string; now: number }
  | { type: "backspaceWord"; clear: boolean }
  | { type: "tick"; now: number };

export const initialEngine = (
  words: string[] = [],
  source?: string,
  timeLimit: number | null = null,
  strict = false
): EngineState => ({
  words,
  source,
  typed: [],
  input: "",
  status: "idle",
  startedAt: null,
  endedAt: null,
  now: 0,
  timeLimit,
  strict,
  keyLog: [],
  commitLog: [],
});

const finish = (s: EngineState, at: number): EngineState => ({
  ...s,
  status: "finished",
  endedAt: at,
  now: at,
});

export function engineReducer(state: EngineState, action: EngineAction): EngineState {
  switch (action.type) {
    case "reset":
      return initialEngine(action.words, action.source, action.timeLimit, action.strict);

    case "start": // races start the clock for everyone at once
      if (state.status !== "idle") return state;
      return { ...state, status: "running", startedAt: action.now, now: action.now };

    case "append":
      return { ...state, words: [...state.words, ...action.words] };

    case "tick": {
      if (state.status !== "running" || state.startedAt === null) return state;
      if (state.timeLimit !== null && action.now - state.startedAt >= state.timeLimit * 1000) {
        return finish(state, state.startedAt + state.timeLimit * 1000);
      }
      return { ...state, now: action.now };
    }

    case "backspaceWord": {
      // Only called when the current input is empty: step back into the
      // previous word if (and only if) it was typed incorrectly.
      if (state.status === "finished" || state.input !== "" || state.typed.length === 0)
        return state;
      const i = state.typed.length - 1;
      const prev = state.typed[i];
      if (prev === state.words[i]) return state;
      return {
        ...state,
        typed: state.typed.slice(0, i),
        input: action.clear ? "" : prev,
        commitLog: state.commitLog.slice(0, -1),
      };
    }

    case "input": {
      if (state.status === "finished") return state;
      const { now } = action;
      let s: EngineState = state;

      // Find what changed relative to the current input.
      let prefix = 0;
      const max = Math.min(s.input.length, action.value.length);
      while (prefix < max && s.input[prefix] === action.value[prefix]) prefix++;
      const added = action.value.slice(prefix);
      if (prefix < s.input.length) s = { ...s, input: s.input.slice(0, prefix) };
      if (!added) return s;

      if (s.status === "idle") {
        s = { ...s, status: "running", startedAt: now, now };
      }
      const t = now - (s.startedAt ?? now);
      let { input, typed } = s;
      const keyLog = [...s.keyLog];
      const commitLog = [...s.commitLog];

      for (const ch of added) {
        const idx = typed.length;
        const target = s.words[idx] ?? "";

        if (ch === " ") {
          if (input === "") continue; // ignore leading spaces
          const correct = input === target;
          keyLog.push({ t, ok: correct, expected: " " });
          if (s.strict && !correct) continue;
          commitLog.push({ t, chars: correct ? target.length + 1 : 0 });
          typed = [...typed, input];
          input = "";
          if (s.timeLimit === null && typed.length >= s.words.length) {
            return finish({ ...s, typed, input, keyLog, commitLog }, now);
          }
          continue;
        }

        if (input.length >= target.length + MAX_EXTRA_CHARS) continue;
        const expected = target[input.length];
        const ok = ch === expected;
        keyLog.push({ t, ok, expected });
        input += ch;

        // The last word finishes the test as soon as it is typed correctly.
        const isLast = idx === s.words.length - 1;
        if (s.timeLimit === null && isLast && input === target) {
          commitLog.push({ t, chars: target.length });
          return finish({ ...s, typed: [...typed, input], input: "", keyLog, commitLog }, now);
        }
      }

      return { ...s, input, typed, keyLog, commitLog, now };
    }
  }
}
