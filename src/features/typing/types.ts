export type TestMode = "time" | "words" | "quote" | "custom";
export type QuoteLength = "short" | "medium" | "long";

export interface TestConfig {
  mode: TestMode;
  time: number; // seconds, for "time" mode
  wordCount: number; // for "words" mode
  quoteLength: QuoteLength;
  punctuation: boolean;
  numbers: boolean;
}

export interface Settings {
  sound: boolean;
  liveStats: boolean;
  smoothCaret: boolean;
}

/** One typed character (including spaces), ms since test start. */
export interface KeyEvent {
  t: number;
  ok: boolean;
  expected?: string;
}

/** A committed word, ms since test start, with the "net" chars it contributes. */
export interface CommitEvent {
  t: number;
  chars: number;
}

export interface PerSecondPoint {
  second: number;
  wpm: number;
  raw: number;
  errors: number | null;
}

export interface CharStats {
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
}

export interface TestResult {
  id: string;
  date: number;
  configKey: string;
  label: string;
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  duration: number; // seconds
  chars: CharStats;
}
