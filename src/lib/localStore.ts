/**
 * A value kept in localStorage that components read with useSyncExternalStore,
 * so every screen showing it stays in step.
 */
export interface LocalStore<T> {
  get: () => T;
  set: (value: T) => void;
  subscribe: (listener: () => void) => () => void;
}

const isPlainObject = (v: unknown): v is object =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    // Fill in settings added since the value was saved.
    if (isPlainObject(fallback)) {
      return isPlainObject(parsed) ? { ...fallback, ...parsed } : fallback;
    }
    return Array.isArray(fallback) && !Array.isArray(parsed) ? fallback : parsed;
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable: ignore */
  }
}

export function createLocalStore<T>(key: string, fallback: T): LocalStore<T> {
  let cache: { value: T } | null = null;
  const listeners = new Set<() => void>();

  return {
    get: () => (cache ??= { value: readLocal(key, fallback) }).value,
    set: (value) => {
      cache = { value };
      writeLocal(key, value);
      listeners.forEach((l) => l());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
