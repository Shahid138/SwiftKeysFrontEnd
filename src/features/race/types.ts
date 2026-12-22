/**
 * The contract between the race screens and whatever runs the race. The
 * screens only use RaceClient, so they know nothing about the connection.
 */

export const RACE_TEXTS = [
  { value: "words-25", label: "25 words" },
  { value: "words-50", label: "50 words" },
  { value: "quote-short", label: "short quote" },
  { value: "quote-medium", label: "medium quote" },
  { value: "quote-long", label: "long quote" },
] as const;

export type RaceText = (typeof RACE_TEXTS)[number]["value"];

export const ROOM_CODE_LENGTH = 5;
export const MAX_PLAYERS = 4;

export const cleanRoomCode = (value: string) =>
  value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, ROOM_CODE_LENGTH);

export interface RacePlayer {
  id: string;
  name: string;
  ready: boolean;
  /** Correct characters divided by total, 0 to 1. */
  progress: number;
  wpm: number;
  /** 1 for the winner. Null until the player finishes, or if time runs out. */
  place: number | null;
}

/** lobby: getting ready. racing: at least one player still typing. finished: everyone is done, or time ran out. */
export type RacePhase = "lobby" | "countdown" | "racing" | "finished";

export interface Room {
  code: string;
  phase: RacePhase;
  text: RaceText;
  /** The host picks the text and starts the race. */
  hostId: string;
  /** Your player id. */
  youId: string;
  players: RacePlayer[];
  /** Seconds left while phase is "countdown". */
  countdown: number;
  /** Counts races in this room, so screens can tell a rematch from the race before. */
  round: number;
  words: string[];
  source?: string;
}

export interface RecentRace {
  id: string;
  date: number;
  against: string[];
  place: number;
  players: number;
  wpm: number;
}

/** Measured on this device. The server works out speed and place itself. */
export interface FinishStats {
  raw: number;
  accuracy: number;
  consistency: number;
}

export interface RaceClient {
  getRoom: () => Room | null;
  /** False while a dropped connection is being restored. */
  isConnected: () => boolean;
  subscribe: (listener: () => void) => () => void;

  /** Both resolve to the room code, and reject with a message fit to show. */
  createRoom: (text: RaceText) => Promise<string>;
  joinRoom: (code: string) => Promise<string>;
  leaveRoom: () => void;

  setReady: (ready: boolean) => void;
  setText: (text: RaceText) => void;
  /** Host only, once everyone is ready. */
  startRace: () => void;
  sendProgress: (progress: number) => void;
  finishRace: (stats: FinishStats) => void;
  /** Back to the lobby, for everyone. */
  returnToLobby: () => void;
  /** Same room, new text. */
  rematch: () => void;

  recentRaces: () => Promise<RecentRace[]>;
}
