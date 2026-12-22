import type { EngineState } from "./engine";
import { keyFor } from "@/features/keyboard/layout";
import type { CharStats, KeyCounts, PerSecondPoint } from "./types";

const wpmOf = (chars: number, ms: number) => (ms > 0 ? chars / 5 / (ms / 60000) : 0);
const round1 = (n: number) => Math.round(n * 10) / 10;

export function elapsedMs(s: EngineState): number {
  if (s.startedAt === null) return 0;
  const end = s.endedAt ?? s.now;
  return Math.max(0, end - s.startedAt);
}

/** Net characters: correct words + their spaces, plus a correct prefix of the word in progress. */
function netChars(s: EngineState, includePartial: boolean): number {
  let chars = s.commitLog.reduce((sum, c) => sum + c.chars, 0);
  if (includePartial && s.input) {
    const target = s.words[s.typed.length] ?? "";
    if (target.startsWith(s.input)) chars += s.input.length;
  }
  return chars;
}

export function liveStats(s: EngineState) {
  const ms = elapsedMs(s);
  const total = s.keyLog.length;
  const ok = s.keyLog.filter((k) => k.ok).length;
  return {
    wpm: Math.round(wpmOf(netChars(s, true), ms)),
    accuracy: total ? Math.round((ok / total) * 100) : 100,
    elapsed: ms / 1000,
  };
}

export function charStats(s: EngineState): CharStats {
  const stats: CharStats = { correct: 0, incorrect: 0, extra: 0, missed: 0 };
  const entries: [string, string, boolean][] = s.typed.map((w, i) => [w, s.words[i] ?? "", true]);
  if (s.input) entries.push([s.input, s.words[s.typed.length] ?? "", false]);

  for (const [typed, target, committed] of entries) {
    const len = Math.max(typed.length, committed ? target.length : typed.length);
    for (let j = 0; j < len; j++) {
      if (j >= target.length) stats.extra++;
      else if (j >= typed.length) stats.missed++;
      else if (typed[j] === target[j]) stats.correct++;
      else stats.incorrect++;
    }
  }
  return stats;
}

/** Monkeytype-style consistency: 100 when every second had the same raw speed. */
function consistencyOf(values: number[]): number {
  if (values.length < 2) return 100;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (mean === 0) return 0;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
  const cv = sd / mean;
  const k = Math.tanh(cv + cv ** 3 / 3 + cv ** 5 / 5);
  return Math.max(0, Math.round((1 - k) * 100));
}

export function perSecond(s: EngineState): PerSecondPoint[] {
  const ms = elapsedMs(s);
  const seconds = Math.max(1, Math.ceil(ms / 1000));
  const points: PerSecondPoint[] = [];
  let ki = 0;
  let ci = 0;
  let cumulative = 0;

  for (let sec = 1; sec <= seconds; sec++) {
    const end = Math.min(sec * 1000, ms);
    const start = (sec - 1) * 1000;
    let typed = 0;
    let errors = 0;
    while (
      ki < s.keyLog.length &&
      (s.keyLog[ki].t < end || (sec === seconds && s.keyLog[ki].t <= end))
    ) {
      typed++;
      if (!s.keyLog[ki].ok) errors++;
      ki++;
    }
    while (ci < s.commitLog.length && (s.commitLog[ci].t < end || sec === seconds)) {
      cumulative += s.commitLog[ci].chars;
      ci++;
    }
    const span = Math.max(end - start, 1);
    points.push({
      second: sec,
      wpm: Math.round(wpmOf(cumulative, end)),
      raw: Math.round(wpmOf(typed, span)),
      errors: errors || null,
    });
  }
  return points;
}

/** Hits and misses for every key that was asked for. */
export function keyCounts(s: EngineState): KeyCounts {
  const counts: KeyCounts = {};
  for (const k of s.keyLog) {
    if (!k.expected) continue;
    const c = (counts[keyFor(k.expected)] ??= { hits: 0, misses: 0 });
    if (k.ok) c.hits++;
    else c.misses++;
  }
  return counts;
}

/** Race distance from 0 to 1: characters that are right, up to the first typo. */
export function raceProgress(s: EngineState): { progress: number; stuck: boolean } {
  if (s.status === "finished") return { progress: 1, stuck: false };
  const target = s.words[s.typed.length] ?? "";
  let good = 0;
  while (good < s.input.length && s.input[good] === target[good]) good++;
  const before = s.typed.reduce((sum, w) => sum + w.length + 1, 0);
  const total = s.words.join(" ").length;
  return { progress: total ? (before + good) / total : 0, stuck: good < s.input.length };
}

export function finalStats(s: EngineState) {
  const ms = elapsedMs(s);
  const total = s.keyLog.length;
  const ok = s.keyLog.filter((k) => k.ok).length;
  const series = perSecond(s);
  // Drop a short trailing partial second so it doesn't skew consistency.
  const rawSeries = (ms % 1000 < 500 && series.length > 1 ? series.slice(0, -1) : series).map(
    (p) => p.raw
  );

  return {
    wpm: round1(wpmOf(netChars(s, true), ms)),
    raw: round1(wpmOf(total, ms)),
    accuracy: total ? round1((ok / total) * 100) : 100,
    consistency: consistencyOf(rawSeries),
    duration: round1(ms / 1000),
    chars: charStats(s),
    series,
    keys: keyCounts(s),
  };
}

export type FinalStats = ReturnType<typeof finalStats>;
