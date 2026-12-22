import { useEffect, useState, useSyncExternalStore } from "react";
import { Navigate, useParams } from "react-router-dom";
import RequireUser from "@/components/RequireUser";
import { LoaderCircle } from "lucide-react";
import { Button, ButtonLink } from "@/components/sk/Button";
import PageTitle from "@/components/sk/PageTitle";
import { Loading, Skeleton } from "@/components/sk/Skeleton";
import { panelClass } from "@/components/sk/styles";
import { raceClient } from "@/features/race/client";
import RaceTrack from "@/features/race/RaceTrack";
import RoomLobby from "@/features/race/RoomLobby";
import {
  cleanRoomCode,
  MAX_PLAYERS,
  ROOM_CODE_LENGTH,
  type RaceClient,
} from "@/features/race/types";

/**
 * Going to another page gives up the seat. It waits a moment, because React
 * unmounts and remounts components in development.
 */
let leaving: number | undefined;

/** The shape of the waiting room, while the server lets you in. */
const RoomSkeleton = () => (
  <Loading
    label="Joining the room…"
    className="flex flex-1 flex-col justify-between gap-8 pt-sk-md"
  >
    <div>
      <Skeleton className="mb-3.5 h-8 w-52" />
      <div className="flex gap-2.5">
        {Array.from({ length: ROOM_CODE_LENGTH }, (_, i) => (
          <Skeleton key={i} className="h-24 w-[clamp(48px,9vw,92px)] rounded-sk-tile" />
        ))}
      </div>
    </div>
    <div>
      <Skeleton className="mb-4 h-8 w-32" />
      <div
        className={`${panelClass} grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4 p-[18px]`}
      >
        {Array.from({ length: MAX_PLAYERS }, (_, i) => (
          <Skeleton key={i} className="h-[178px] rounded-sk-tile opacity-70" />
        ))}
      </div>
    </div>
    <Skeleton className="h-14 w-full" />
  </Loading>
);

const Reconnecting = () => (
  <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
    <p
      role="status"
      className="flex animate-sk-rise items-center gap-2.5 rounded-sk-cap bg-sk-panel px-5 py-3 text-sk-panel-ink shadow-sk-popover"
    >
      <LoaderCircle size={18} aria-hidden className="shrink-0 animate-spin" />
      Connection lost. Reconnecting…
    </p>
  </div>
);

/** One room: waiting, racing and results. Opening an invite link joins the room. */
function RoomView({ client, code }: { client: RaceClient; code: string }) {
  const room = useSyncExternalStore(client.subscribe, client.getRoom);
  const connected = useSyncExternalStore(client.subscribe, client.isConnected);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const inRoom = room?.code === code;

  useEffect(() => {
    if (inRoom) return;
    let current = true;
    client.joinRoom(code).catch((err: unknown) => {
      if (current) setError(err instanceof Error ? err.message : "Something went wrong.");
    });
    return () => {
      current = false;
    };
  }, [client, code, inRoom, attempt]);

  useEffect(() => {
    window.clearTimeout(leaving);
    return () => {
      leaving = window.setTimeout(client.leaveRoom);
    };
  }, [client]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-start justify-center gap-6">
        <PageTitle title="We could not open this room">{error}</PageTitle>
        <div className="flex flex-wrap gap-sk-sm">
          <Button
            variant="accent"
            onClick={() => {
              setError("");
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </Button>
          <ButtonLink to="/multiplayer">Back to multiplayer</ButtonLink>
        </div>
      </div>
    );
  }
  if (!inRoom) return <RoomSkeleton />;
  return (
    <>
      {room.phase === "lobby" ? (
        <RoomLobby room={room} client={client} />
      ) : (
        <RaceTrack key={room.round} room={room} client={client} />
      )}
      {!connected && <Reconnecting />}
    </>
  );
}

const RaceRoom = () => {
  const code = cleanRoomCode(useParams().code ?? "");

  if (!raceClient || code.length !== ROOM_CODE_LENGTH) {
    return <Navigate to="/multiplayer" replace />;
  }
  return (
    <RequireUser>
      <RoomView key={code} client={raceClient} code={code} />
    </RequireUser>
  );
};

export default RaceRoom;
