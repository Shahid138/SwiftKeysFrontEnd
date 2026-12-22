import { describe, expect, it } from "vitest";
import { engineReducer, initialEngine, MAX_EXTRA_CHARS, type EngineState } from "./engine";
import { finalStats, keyCounts, raceProgress } from "./stats";

const type = (s: EngineState, value: string, now: number) =>
  engineReducer(s, { type: "input", value, now });

describe("engineReducer", () => {
  it("starts the clock on the first keystroke", () => {
    const s = type(initialEngine(["hello"]), "h", 1000);
    expect(s.status).toBe("running");
    expect(s.startedAt).toBe(1000);
  });

  it("allows backspacing into a wrong word but not a correct one", () => {
    let s = initialEngine(["hello", "world", "foo"]);
    s = type(s, "helo ", 1000);
    expect(s.typed).toEqual(["helo"]);

    s = engineReducer(s, { type: "backspaceWord", clear: false });
    expect(s.typed).toEqual([]);
    expect(s.input).toBe("helo");

    s = type(s, "hell", 1100);
    s = type(s, "hello ", 1200);
    s = engineReducer(s, { type: "backspaceWord", clear: false });
    expect(s.typed).toEqual(["hello"]);
  });

  it("finishes as soon as the last word is typed correctly", () => {
    let s = initialEngine(["ab", "cd"]);
    s = type(s, "ab ", 0);
    s = type(s, "c", 500);
    expect(s.status).toBe("running");
    s = type(s, "cd", 1000);
    expect(s.status).toBe("finished");
    expect(s.endedAt).toBe(1000);
  });

  it("ends time mode exactly at the limit", () => {
    let s = initialEngine(["aa", "bb"], undefined, 2);
    s = type(s, "a", 0);
    s = engineReducer(s, { type: "tick", now: 2500 });
    expect(s.status).toBe("finished");
    expect(s.endedAt).toBe(2000);
  });

  it("caps extra characters", () => {
    const s = type(initialEngine(["a", "b"]), "a" + "z".repeat(30), 0);
    expect(s.input).toHaveLength(1 + MAX_EXTRA_CHARS);
  });

  it("ignores input after the test is finished", () => {
    let s = type(initialEngine(["a"]), "a", 0);
    expect(s.status).toBe("finished");
    s = type(s, "x", 100);
    expect(s.keyLog).toHaveLength(1);
  });
});

describe("finalStats", () => {
  it("computes wpm, accuracy and character counts", () => {
    let s = initialEngine(["hello", "world", "foo"]);
    s = type(s, "helo ", 1000); // wrong word, then corrected
    s = engineReducer(s, { type: "backspaceWord", clear: true });
    s = type(s, "hello ", 1500);
    s = type(s, "world ", 2500);
    s = type(s, "foo", 3000);

    const f = finalStats(s);
    // 6 + 6 + 3 correct chars in 2 seconds → 15 / 5 / (2 / 60) = 90 wpm
    expect(f.wpm).toBe(90);
    expect(f.chars).toEqual({ correct: 13, incorrect: 0, extra: 0, missed: 0 });
    expect(f.accuracy).toBeLessThan(100);
    expect(f.series).toHaveLength(2);
  });

  it("counts a partial last word in time mode", () => {
    let s = initialEngine(["abc", "def"], undefined, 1);
    s = type(s, "abc d", 0);
    s = engineReducer(s, { type: "tick", now: 1000 });
    const f = finalStats(s);
    expect(f.duration).toBe(1);
    expect(f.chars.correct).toBe(4);
    expect(f.accuracy).toBe(100);
  });
});

describe("strict mode", () => {
  const strict = () => initialEngine(["ab", "cd"], undefined, null, true);

  it("holds a wrong word until it is fixed", () => {
    let s = engineReducer(strict(), { type: "start", now: 0 });
    s = type(s, "ax", 100);
    s = type(s, "ax ", 200);
    expect(s.typed).toEqual([]);
    expect(raceProgress(s)).toEqual({ progress: 1 / 5, stuck: true });

    s = type(s, "a", 300);
    s = type(s, "ab", 400);
    s = type(s, "ab ", 500);
    expect(s.typed).toEqual(["ab"]);
    expect(raceProgress(s)).toEqual({ progress: 3 / 5, stuck: false });
  });

  it("cannot finish on a wrong last word", () => {
    let s = type(strict(), "ab ", 0);
    s = type(s, "cx", 100);
    s = type(s, "cx ", 200);
    expect(s.status).toBe("running");
    s = type(s, "cd", 300);
    expect(s.status).toBe("finished");
    expect(raceProgress(s).progress).toBe(1);
  });

  it("starts the clock before the first key", () => {
    let s = engineReducer(strict(), { type: "start", now: 1000 });
    s = type(s, "a", 3000);
    expect(s.startedAt).toBe(1000);
  });
});

describe("keyCounts", () => {
  it("counts hits and misses by physical key", () => {
    let s = initialEngine(["Aa?", "b"]);
    s = type(s, "A", 0);
    s = type(s, "Ax", 10);
    s = type(s, "Ax?", 20);
    expect(keyCounts(s)).toEqual({
      a: { hits: 1, misses: 1 },
      "/": { hits: 1, misses: 0 },
    });
  });
});
