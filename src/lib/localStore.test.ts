import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLocalStore } from "./localStore";

const data = new Map<string, string>();

beforeEach(() => {
  data.clear();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("createLocalStore", () => {
  it("fills in fields added since the value was saved", () => {
    data.set("s", '{"sound":true}');
    expect(createLocalStore("s", { sound: false, caret: true }).get()).toEqual({
      sound: true,
      caret: true,
    });
  });

  it("falls back when the saved value is damaged or the wrong shape", () => {
    data.set("a", "{oops");
    data.set("b", '{"not":"a list"}');
    data.set("c", "null");
    expect(createLocalStore("a", 1).get()).toBe(1);
    expect(createLocalStore<number[]>("b", []).get()).toEqual([]);
    expect(createLocalStore("c", { x: 1 }).get()).toEqual({ x: 1 });
  });

  it("saves, notifies, and keeps the same reference between reads", () => {
    const store = createLocalStore<number[]>("list", []);
    const listener = vi.fn();
    const stop = store.subscribe(listener);
    store.set([1]);
    expect(listener).toHaveBeenCalledOnce();
    expect(store.get()).toBe(store.get());
    expect(data.get("list")).toBe("[1]");
    stop();
    store.set([2]);
    expect(listener).toHaveBeenCalledOnce();
  });
});
