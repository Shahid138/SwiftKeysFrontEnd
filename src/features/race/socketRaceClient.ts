import { io, type Socket } from "socket.io-client";
import { apiGet, getToken, UNREACHABLE, type Reply } from "@/lib/api";
import type { FinishStats, RaceClient, RacePlayer, RecentRace, Room } from "./types";

const REPLY_TIMEOUT_MS = 10_000;
const RECONNECT_MS = 2_000;
const SEAT_LOST =
  "Your connection was gone for too long, so the room closed or went on without you.";

/** Races against real people. The connection is only open while you are in a room. */
export function createSocketRaceClient(serverUrl: string): RaceClient {
  let socket: Socket | null = null;
  let room: Room | null = null;
  /** Kept until the server gives you a place, in case the connection drops at the finish. */
  let unsentFinish: FinishStats | null = null;
  /** The join being answered. Asking again for the same room waits for the same answer. */
  let joining: { code: string; answer: Promise<string> } | null = null;
  let connected = true;
  /** A room that dropped us. The next join reports it instead of trying a code that is gone. */
  let lostRoom: string | null = null;
  const listeners = new Set<() => void>();

  const notify = () => listeners.forEach((l) => l());

  const setRoom = (next: Room | null) => {
    if (next?.round !== room?.round || next?.players.find((p) => p.id === next.youId)?.place) {
      unsentFinish = null;
    }
    room = next;
    notify();
  };

  const setConnected = (next: boolean) => {
    if (connected === next) return;
    connected = next;
    notify();
  };

  const connect = (): Socket => {
    if (socket) return socket;
    const s = io(serverUrl, {
      forceNew: true,
      auth: (send) => {
        getToken().then(
          (token) => send({ token }),
          () => send({})
        );
      },
    });
    s.on("room", setRoom);
    s.on("progress", (players: RacePlayer[]) => {
      if (room) setRoom({ ...room, players });
    });
    s.on("connect", () => {
      // Back after a dropped connection: take the seat again.
      if (!room) return;
      s.emit("room:join", room.code, (reply: Reply<string>) => {
        if (s !== socket) return;
        if (!reply.success) {
          lostRoom = room?.code ?? null;
          leaveRoom();
          return;
        }
        if (unsentFinish) s.emit("race:finish", unsentFinish);
        setConnected(true);
      });
    });
    s.on("disconnect", () => {
      if (s === socket) setConnected(false);
    });
    s.on("connect_error", () => {
      // Socket.IO stops trying when the server refuses. In a room, keep trying.
      if (!room || s.active) return;
      window.setTimeout(() => s === socket && s.connect(), RECONNECT_MS);
    });
    socket = s;
    return s;
  };

  const leaveRoom = () => {
    joining = null;
    socket?.disconnect();
    socket = null;
    connected = true;
    if (room) setRoom(null);
  };

  /** Sends a request and waits for the room code, or fails with a message for the player. */
  const enter = (event: "room:create" | "room:join", value: string) =>
    new Promise<string>((resolve, reject) => {
      const s = connect();
      const done = (finish: () => void) => {
        s.off("connect_error", onError);
        finish();
      };
      const fail = (message: string) =>
        done(() => {
          // Don't keep retrying in the background for a room we are not in.
          if (s === socket && !room) leaveRoom();
          reject(new Error(message));
        });
      // The server refused the sign-in when the socket gives up; otherwise it is unreachable.
      const onError = (err: Error) => fail(s.active ? UNREACHABLE : err.message);
      s.on("connect_error", onError);
      s.timeout(REPLY_TIMEOUT_MS).emit(event, value, (err: Error | null, reply: Reply<string>) => {
        if (err) fail(UNREACHABLE);
        else if (!reply.success) fail(reply.message);
        else done(() => resolve(reply.data));
      });
    });

  /** Presses made while disconnected are dropped: the page says it is reconnecting. */
  const send = (event: string, value?: unknown) => {
    if (socket?.connected) socket.emit(event, value);
  };

  return {
    getRoom: () => room,
    isConnected: () => connected,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    createRoom: (text) => enter("room:create", text),
    joinRoom: async (code) => {
      if (room?.code === code) return code;
      if (lostRoom === code) {
        lostRoom = null;
        throw new Error(SEAT_LOST);
      }
      if (joining?.code === code) return joining.answer;
      const request = { code, answer: enter("room:join", code) };
      joining = request;
      try {
        return await request.answer;
      } finally {
        if (joining === request) joining = null;
      }
    },
    leaveRoom,
    setReady: (ready) => send("room:ready", ready),
    setText: (text) => send("room:text", text),
    startRace: () => send("race:start"),
    // Old distances are worthless, so don't save them up while disconnected.
    sendProgress: (progress) => socket?.volatile.emit("race:progress", progress),
    finishRace: ({ raw, accuracy, consistency }) => {
      unsentFinish = { raw, accuracy, consistency };
      send("race:finish", unsentFinish);
    },
    returnToLobby: () => send("room:lobby"),
    rematch: () => send("race:rematch"),
    recentRaces: async () => (await apiGet<{ races: RecentRace[] }>("/api/races/recent")).races,
  };
}
