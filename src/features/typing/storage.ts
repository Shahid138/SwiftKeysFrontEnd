import type { Settings, TestConfig, TestResult } from "./types";

const KEYS = {
  config: "swiftkeys:config",
  settings: "swiftkeys:settings",
  custom: "swiftkeys:customText",
  history: "swiftkeys:history",
} as const;

const HISTORY_LIMIT = 100;

export const DEFAULT_CONFIG: TestConfig = {
  mode: "time",
  time: 30,
  wordCount: 25,
  quoteLength: "medium",
  punctuation: false,
  numbers: false,
};

export const DEFAULT_SETTINGS: Settings = {
  sound: false,
  liveStats: true,
  smoothCaret: true,
};

export const DEFAULT_CUSTOM_TEXT =
  "The quick brown fox jumps over the lazy dog. Paste or write any text you want to practice here.";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return typeof fallback === "object" && fallback !== null && !Array.isArray(fallback)
      ? { ...fallback, ...parsed }
      : parsed;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable: ignore */
  }
}

export const loadConfig = () => read(KEYS.config, DEFAULT_CONFIG);
export const saveConfig = (c: TestConfig) => write(KEYS.config, c);
export const loadSettings = () => read(KEYS.settings, DEFAULT_SETTINGS);
export const saveSettings = (s: Settings) => write(KEYS.settings, s);
export const loadCustomText = () => read(KEYS.custom, DEFAULT_CUSTOM_TEXT);
export const saveCustomText = (t: string) => write(KEYS.custom, t);
/* History is an external store (localStorage), read with useSyncExternalStore. */
let historyCache: TestResult[] | null = null;
const historyListeners = new Set<() => void>();

export function getHistory(): TestResult[] {
  historyCache ??= read<TestResult[]>(KEYS.history, []);
  return historyCache;
}

export function subscribeHistory(listener: () => void) {
  historyListeners.add(listener);
  return () => historyListeners.delete(listener);
}

function setHistory(history: TestResult[]) {
  historyCache = history;
  write(KEYS.history, history);
  historyListeners.forEach((l) => l());
}

export function addToHistory(result: TestResult) {
  const current = getHistory();
  if (current.some((r) => r.id === result.id)) return;
  setHistory([result, ...current].slice(0, HISTORY_LIMIT));
}

export function clearHistory() {
  setHistory([]);
}

/** Identifies comparable tests, for personal bests. */
export function configKey(c: TestConfig): string {
  const mods = `${c.punctuation ? "p" : ""}${c.numbers ? "n" : ""}`;
  switch (c.mode) {
    case "time":
      return `time-${c.time}-${mods}`;
    case "words":
      return `words-${c.wordCount}-${mods}`;
    case "quote":
      return `quote-${c.quoteLength}`;
    case "custom":
      return "custom";
  }
}

export function configLabel(c: TestConfig): string {
  const mods = [c.punctuation && "punctuation", c.numbers && "numbers"].filter(Boolean);
  const base =
    c.mode === "time"
      ? `time ${c.time}s`
      : c.mode === "words"
        ? `words ${c.wordCount}`
        : c.mode === "quote"
          ? `quote ${c.quoteLength}`
          : "custom";
  return c.mode === "time" || c.mode === "words" ? [base, ...mods].join(" · ") : base;
}

export function personalBest(history: TestResult[], key: string): TestResult | undefined {
  return history
    .filter((r) => r.configKey === key)
    .reduce<TestResult | undefined>((best, r) => (!best || r.wpm > best.wpm ? r : best), undefined);
}
