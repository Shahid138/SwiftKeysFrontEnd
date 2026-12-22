import { generateTest } from "@/features/typing/textGen";
import { DEFAULT_CONFIG } from "@/features/typing/storage";
import type { QuoteLength } from "@/features/typing/types";
import { MAX_PLAYERS, type RaceClient, type RacePlayer, type RaceText, type Room } from "./types";

/**
 * DEVELOPMENT ONLY. Plays the part of the server with three simulated rivals,
 * so the race screens can be built and tested before the backend exists.
 */

const YOU = "you";
const RIVALS = [
  { id: "bot-1", name: "Bot 1", wpm: 38 },
  { id: "bot-2", name: "Bot 2", wpm: 55 },
  { id: "bot-3", name: "Bot 3", wpm: 72 },
];

const COUNTDOWN_STEP_MS = 800;
const TICK_MS = 200;

const newPlayer = (id: string, name: string, ready = false): RacePlayer => ({
  id,
  name,
  ready,
  progress: 0,
  wpm: 0,
  place: null,
});

function makeText(text: RaceText) {
  const [mode, size] = text.split("-");
  return generateTest(
    mode === "words"
      ? { ...DEFAULT_CONFIG, mode: "words", wordCount: Number(size) }
      : { ...DEFAULT_CONFIG, mode: "quote", quoteLength: size as QuoteLength },
    ""
  );
}

const randomCode = () => {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no lookalikes
  return Array.from({ length: 5 }, () => letters[Math.floor(Math.random() * letters.length)]).join(
    ""
  );
};

export function createMockRaceClient(): RaceClient {
  let room: Room | null = null;
  let timers: number[] = [];
  const listeners = new Set<() => void>();

  const update = (patch: Partial<Room>) => {
    if (!room) return;
    room = { ...room, ...patch };
    listeners.forEach((l) => l());
  };
  const updatePlayer = (id: string, patch: Partial<RacePlayer>) => {
    if (!room) return;
    update({ players: room.players.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
  };
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  const every = (fn: () => void, ms: number) => timers.push(window.setInterval(fn, ms));
  // Browsers share ids between timeouts and intervals, so one call clears both.
  const stopTimers = () => {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  };

  const openRoom = (code: string, text: RaceText) => {
    stopTimers();
    room = {
      code,
      phase: "lobby",
      text,
      hostId: YOU,
      youId: YOU,
      players: [newPlayer(YOU, "You"), newPlayer(RIVALS[0].id, RIVALS[0].name, true)],
      countdown: 0,
      round: 0,
      words: [],
    };
    listeners.forEach((l) => l());
    RIVALS.slice(1, MAX_PLAYERS - 1).forEach((r, i) => {
      later(
        () => room && update({ players: [...room.players, newPlayer(r.id, r.name)] }),
        1200 * (i + 1)
      );
      later(() => updatePlayer(r.id, { ready: true }), 1200 * (i + 1) + 900);
    });
    return code;
  };

  const finish = (id: string, wpm: number) => {
    if (!room || room.players.find((p) => p.id === id)?.place) return;
    const place = room.players.filter((p) => p.place !== null).length + 1;
    updatePlayer(id, { place, wpm, progress: 1 });
    if (room.players.every((p) => p.place !== null)) {
      stopTimers();
      update({ phase: "finished" });
    }
  };

  const run = () => {
    if (!room) return;
    const total = room.words.join(" ").length;
    const startedAt = performance.now();
    update({ phase: "racing", countdown: 0 });
    every(() => {
      const minutes = (performance.now() - startedAt) / 60000;
      for (const r of RIVALS) {
        const player = room?.players.find((p) => p.id === r.id);
        if (!player || player.place) continue;
        const progress = Math.min(1, (r.wpm * 5 * minutes) / total);
        if (progress >= 1) finish(r.id, r.wpm);
        else updatePlayer(r.id, { progress, wpm: r.wpm });
      }
    }, TICK_MS);
  };

  const start = () => {
    if (!room) return;
    stopTimers();
    const { words, source } = makeText(room.text);
    update({
      phase: "countdown",
      countdown: 3,
      round: room.round + 1,
      words,
      source,
      players: room.players.map((p) => ({ ...p, progress: 0, wpm: 0, place: null })),
    });
    later(() => update({ countdown: 2 }), COUNTDOWN_STEP_MS);
    later(() => update({ countdown: 1 }), COUNTDOWN_STEP_MS * 2);
    later(run, COUNTDOWN_STEP_MS * 3);
  };

  return {
    requiresAccount: false,
    getRoom: () => room,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    createRoom: async (text) => openRoom(randomCode(), text),
    joinRoom: async (code) => (room?.code === code ? code : openRoom(code, "words-25")),
    leaveRoom: () => {
      if (!room) return;
      stopTimers();
      room = null;
      listeners.forEach((l) => l());
    },
    setReady: (ready) => updatePlayer(YOU, { ready }),
    setText: (text) => update({ text }),
    startRace: () => {
      if (room?.phase === "lobby" && room.players.every((p) => p.ready)) start();
    },
    sendProgress: (progress, wpm) => updatePlayer(YOU, { progress, wpm }),
    finishRace: (wpm) => finish(YOU, wpm),
    returnToLobby: () => {
      if (!room) return;
      stopTimers();
      update({
        phase: "lobby",
        players: room.players.map((p) => ({ ...newPlayer(p.id, p.name), ready: p.id !== YOU })),
      });
    },
    rematch: start,
    recentRaces: async () => [],
  };
}
