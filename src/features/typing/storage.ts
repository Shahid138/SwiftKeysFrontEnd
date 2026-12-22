import { createLocalStore, readLocal, writeLocal } from "@/lib/localStore";
import type { Settings, TestConfig, TestResult } from "./types";

const KEYS = {
  config: "swiftkeys:config",
  settings: "swiftkeys:settings",
  custom: "swiftkeys:customText",
  history: "swiftkeys:history",
} as const;

export const HISTORY_LIMIT = 100;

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

export const loadConfig = () => readLocal(KEYS.config, DEFAULT_CONFIG);
export const saveConfig = (c: TestConfig) => writeLocal(KEYS.config, c);
export const loadCustomText = () => readLocal(KEYS.custom, DEFAULT_CUSTOM_TEXT);
export const saveCustomText = (t: string) => writeLocal(KEYS.custom, t);

export const settingsStore = createLocalStore<Settings>(KEYS.settings, DEFAULT_SETTINGS);
export const updateSettings = (patch: Partial<Settings>) =>
  settingsStore.set({ ...settingsStore.get(), ...patch });

/** Finished tests, newest first. */
export const historyStore = createLocalStore<TestResult[]>(KEYS.history, []);

export function addToHistory(result: TestResult) {
  const current = historyStore.get();
  if (current.some((r) => r.id === result.id)) return;
  historyStore.set([result, ...current].slice(0, HISTORY_LIMIT));
}

export const clearHistory = () => historyStore.set([]);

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
