import { createMockRaceClient } from "./mockRaceClient";
import type { RaceClient } from "./types";

/**
 * Null means racing is not available yet, and the lobby says so. Production
 * stays null until there is a server, so nobody races simulated players.
 */
export const raceClient: RaceClient | null = import.meta.env.DEV ? createMockRaceClient() : null;
