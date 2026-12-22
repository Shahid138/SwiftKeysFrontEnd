import type { KeyTone } from "@/features/keyboard/Keyboard";
import type { TestResult } from "@/features/typing/types";

export type Kind = "all" | "time" | "words" | "quote";

export interface Filter {
  /** Number of days up to and including today, or null for everything. */
  days: number | null;
  kind: Kind;
}

/** Local midnight, `daysAgo` days before the day of `time`. */
export function startOfDay(time: number, daysAgo = 0): number {
  const d = new Date(time);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysAgo).getTime();
}

export function filterResults(results: TestResult[], { days, kind }: Filter, now: number) {
  const from = days === null ? -Infinity : startOfDay(now, days - 1);
  return results.filter(
    (r) => r.date >= from && (kind === "all" || r.configKey.startsWith(`${kind}-`))
  );
}

const mean = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;

/** Totals for a list of results. */
export function summarize(results: TestResult[]) {
  return {
    tests: results.length,
    wpm: Math.round(mean(results.map((r) => r.wpm))),
    best: Math.round(results.reduce((best, r) => Math.max(best, r.wpm), 0)),
    accuracy: Math.round(mean(results.map((r) => r.accuracy))),
    seconds: results.reduce((sum, r) => sum + r.duration, 0),
  };
}

export interface DayPoint {
  day: number;
  wpm: number;
  tests: number;
}

/** Average speed for every day with a test, oldest first. */
export function dailySpeed(results: TestResult[]): DayPoint[] {
  const days = new Map<number, number[]>();
  for (const r of results) {
    const day = startOfDay(r.date);
    days.set(day, [...(days.get(day) ?? []), r.wpm]);
  }
  return [...days.entries()]
    .map(([day, speeds]) => ({ day, wpm: Math.round(mean(speeds)), tests: speeds.length }))
    .sort((a, b) => a.day - b.day);
}

const BEST_TESTS = [
  ["time 15s", "time-15-"],
  ["time 30s", "time-30-"],
  ["time 60s", "time-60-"],
  ["time 120s", "time-120-"],
  ["words 10", "words-10-"],
  ["words 25", "words-25-"],
  ["words 50", "words-50-"],
  ["words 100", "words-100-"],
] as const;

/** Best speed per test length, with or without punctuation and numbers. */
export function personalBests(results: TestResult[]): { label: string; wpm: number | null }[] {
  return BEST_TESTS.map(([label, prefix]) => {
    const speeds = results.filter((r) => r.configKey.startsWith(prefix)).map((r) => r.wpm);
    return { label, wpm: speeds.length ? Math.round(Math.max(...speeds)) : null };
  });
}

/** Below this a single slip would look like a weak key. */
const MIN_PRESSES = 10;

export interface KeyRate {
  key: string;
  /** Percent missed, one decimal. */
  rate: number;
}

/** How often each key is missed, worst first. */
export function keyMissRates(results: TestResult[]): KeyRate[] {
  const totals = new Map<string, { hits: number; misses: number }>();
  for (const r of results) {
    for (const [key, c] of Object.entries(r.keys ?? {})) {
      const t = totals.get(key) ?? { hits: 0, misses: 0 };
      totals.set(key, { hits: t.hits + c.hits, misses: t.misses + c.misses });
    }
  }
  return [...totals.entries()]
    .filter(([, t]) => t.hits + t.misses >= MIN_PRESSES)
    .map(([key, t]) => ({
      key,
      rate: Math.round((t.misses / (t.hits + t.misses)) * 1000) / 10,
    }))
    .sort((a, b) => b.rate - a.rate);
}

/** Color step on the missed-keys map: one step for every 2%, the last from 8%. */
export function heatTone(rate: number): KeyTone | undefined {
  const step = Math.min(4, Math.floor(rate / 2));
  return step > 0 ? (`heat-${step}` as KeyTone) : undefined;
}

/** "Today", "Yesterday" or a short date. */
export function dayLabel(time: number, now: number): string {
  const day = startOfDay(time);
  if (day === startOfDay(now)) return "Today";
  if (day === startOfDay(now, 1)) return "Yesterday";
  return new Date(time).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export function dateTimeLabel(time: number, now: number): string {
  const clock = new Date(time).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dayLabel(time, now)}, ${clock}`;
}
