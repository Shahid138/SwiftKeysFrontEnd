import type { RacePlayer, Room } from "./types";

/** Text color classes: the car and bar are drawn in currentColor. */
const PLAYER_COLORS = [
  "text-sk-player-1",
  "text-sk-player-2",
  "text-sk-player-3",
  "text-sk-player-4",
];

/** You are always yellow. The others keep the color of the seat they sit in. */
export function playerColor(room: Room, id: string): string {
  if (id === room.youId) return PLAYER_COLORS[0];
  const others = room.players.filter((p) => p.id !== room.youId);
  return PLAYER_COLORS[
    1 +
      Math.max(
        0,
        others.findIndex((p) => p.id === id)
      )
  ];
}

/** Finished players by place, then everyone else by distance. */
export const byStanding = (a: RacePlayer, b: RacePlayer) =>
  (a.place ?? 99) - (b.place ?? 99) || b.progress - a.progress;

export const ordinal = (place: number) => ["1st", "2nd", "3rd"][place - 1] ?? `${place}th`;
