import { SERVER_URL } from "@/lib/api";
import { createSocketRaceClient } from "./socketRaceClient";
import type { RaceClient } from "./types";

/**
 * Null means racing is not available, and the lobby says so. That is the case
 * in a production build made without VITE_API_URL.
 */
export const raceClient: RaceClient | null =
  SERVER_URL || import.meta.env.DEV ? createSocketRaceClient(SERVER_URL) : null;
