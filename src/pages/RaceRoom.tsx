import { useEffect, useState, useSyncExternalStore } from "react";
import { Navigate, useParams } from "react-router-dom";
import RequireUser from "@/components/RequireUser";
import { ButtonLink } from "@/components/sk/Button";
import PageTitle from "@/components/sk/PageTitle";
import { raceClient } from "@/features/race/client";
import RaceTrack from "@/features/race/RaceTrack";
import RoomLobby from "@/features/race/RoomLobby";
import { cleanRoomCode, ROOM_CODE_LENGTH, type RaceClient } from "@/features/race/types";

/** One room: waiting, racing and results. Opening an invite link joins the room. */
function RoomView({ client, code }: { client: RaceClient; code: string }) {
  const room = useSyncExternalStore(client.subscribe, client.getRoom);
  const [error, setError] = useState("");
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
  }, [client, code, inRoom]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-start justify-center gap-6">
        <PageTitle title="We could not open this room">{error}</PageTitle>
        <ButtonLink to="/multiplayer" variant="accent">
          Back to multiplayer
        </ButtonLink>
      </div>
    );
  }
  if (!inRoom) return <p role="status">Joining the room…</p>;
  if (room.phase === "lobby") return <RoomLobby room={room} client={client} />;
  return <RaceTrack key={room.round} room={room} client={client} />;
}

const RaceRoom = () => {
  const code = cleanRoomCode(useParams().code ?? "");

  if (!raceClient || code.length !== ROOM_CODE_LENGTH) {
    return <Navigate to="/multiplayer" replace />;
  }
  const view = <RoomView key={code} client={raceClient} code={code} />;
  return raceClient.requiresAccount ? <RequireUser>{view}</RequireUser> : view;
};

export default RaceRoom;
