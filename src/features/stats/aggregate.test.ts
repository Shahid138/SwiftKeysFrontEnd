import { describe, expect, it } from "vitest";
import type { TestResult } from "@/features/typing/types";
import {
  dailySpeed,
  dayLabel,
  filterResults,
  heatTone,
  keyMissRates,
  personalBests,
  summarize,
} from "./aggregate";

const NOW = new Date(2026, 11, 23, 15, 0).getTime();
const at = (daysAgo: number, hour = 12) => new Date(2026, 11, 23 - daysAgo, hour).getTime();

let id = 0;
const result = (patch: Partial<TestResult>): TestResult => ({
  id: `r${id++}`,
  date: at(0),
  configKey: "time-30-",
  label: "time 30s",
  wpm: 60,
  raw: 62,
  accuracy: 95,
  consistency: 80,
  duration: 30,
  chars: { correct: 0, incorrect: 0, extra: 0, missed: 0 },
  ...patch,
});

describe("filterResults", () => {
  it("counts whole days, today included", () => {
    const results = [result({ date: at(6, 0) }), result({ date: at(7, 23) })];
    expect(filterResults(results, { days: 7, kind: "all" }, NOW)).toEqual([results[0]]);
    expect(filterResults(results, { days: null, kind: "all" }, NOW)).toHaveLength(2);
  });

  it("filters by test type", () => {
    const quote = result({ configKey: "quote-short" });
    const results = [result({}), quote, result({ configKey: "custom" })];
    expect(filterResults(results, { days: null, kind: "quote" }, NOW)).toEqual([quote]);
  });
});

describe("summaries", () => {
  it("handles an empty list", () => {
    expect(summarize([])).toEqual({ tests: 0, wpm: 0, best: 0, accuracy: 0, seconds: 0 });
    expect(dailySpeed([])).toEqual([]);
    expect(keyMissRates([])).toEqual([]);
  });

  it("averages speed per day, oldest first", () => {
    const points = dailySpeed([
      result({ wpm: 70 }),
      result({ wpm: 60 }),
      result({ wpm: 50, date: at(2) }),
    ]);
    expect(points.map((p) => [p.wpm, p.tests])).toEqual([
      [50, 1],
      [65, 2],
    ]);
  });

  it("finds bests across punctuation and numbers without mixing lengths", () => {
    const bests = personalBests([
      result({ configKey: "words-10-", wpm: 70 }),
      result({ configKey: "words-10-pn", wpm: 75 }),
      result({ configKey: "words-100-", wpm: 90 }),
    ]);
    expect(bests.find((b) => b.label === "words 10")?.wpm).toBe(75);
    expect(bests.find((b) => b.label === "time 15s")?.wpm).toBeNull();
  });
});

describe("missed keys", () => {
  it("adds up results, skips old ones without key data and rare keys", () => {
    const rates = keyMissRates([
      result({ keys: { b: { hits: 8, misses: 1 }, q: { hits: 0, misses: 1 } } }),
      result({ keys: { b: { hits: 10, misses: 1 }, a: { hits: 20, misses: 0 } } }),
      result({}),
    ]);
    expect(rates).toEqual([
      { key: "b", rate: 10 },
      { key: "a", rate: 0 },
    ]);
  });

  it("maps rates to color steps", () => {
    expect([0, 1.9, 2, 5, 7.9, 8, 40].map(heatTone)).toEqual([
      undefined,
      undefined,
      "heat-1",
      "heat-2",
      "heat-3",
      "heat-4",
      "heat-4",
    ]);
  });
});

it("names recent days", () => {
  expect(dayLabel(at(0, 0), NOW)).toBe("Today");
  expect(dayLabel(at(1, 23), NOW)).toBe("Yesterday");
});
