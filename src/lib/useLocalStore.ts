import { useSyncExternalStore } from "react";
import type { LocalStore } from "./localStore";

export const useLocalStore = <T>(store: LocalStore<T>): T =>
  useSyncExternalStore(store.subscribe, store.get);
