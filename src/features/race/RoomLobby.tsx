import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { Button } from "@/components/sk/Button";
import { OptionGroup } from "@/components/sk/Option";
import { panelClass } from "@/components/sk/styles";
import { MAX_PLAYERS, RACE_TEXTS, type RaceClient, type RacePlayer, type Room } from "./types";

function Seat({ player, you }: { player?: RacePlayer; you: boolean }) {
  const look = !player
    ? "border-2 border-sk-panel-outline pb-[26px] text-sk-panel-muted"
    : player.ready
      ? "translate-y-[7px] bg-sk-accent pb-4 text-sk-on-accent"
      : "bg-sk-cap pb-[26px] text-sk-ink shadow-sk-card";

  return (
    <li
      className={clsx(
        "flex min-h-[178px] flex-col justify-between rounded-sk-tile px-[18px] pt-[18px] transition-[transform,background-color] duration-(--sk-duration-swap) ease-sk-out",
        look
      )}
    >
      <span aria-hidden="true" className="text-[54px] leading-none font-semibold">
        {player ? player.name.charAt(0).toUpperCase() : "+"}
      </span>
      <span>
        <span className="block truncate text-(length:--sk-text-field) font-semibold">
          {player ? player.name : "Open seat"}
          {you && player?.name !== "You" && " (you)"}
        </span>
        <span className="block">
          {!player ? "Waiting for a friend" : player.ready ? "Ready" : "Not ready yet"}
        </span>
      </span>
    </li>
  );
}

function CopyLink() {
  const [note, setNote] = useState("");
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote("Copied");
    } catch {
      setNote("Copy the address of this page instead");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(""), 2500);
  };

  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <span role="status" className="text-sk-ink-muted">
        {note}
      </span>
      <Button onClick={() => void copy()}>Copy invite link</Button>
    </div>
  );
}

/** Waiting room: code, seats and the race text. */
export default function RoomLobby({ room, client }: { room: Room; client: RaceClient }) {
  const you = room.players.find((p) => p.id === room.youId);
  const isHost = room.hostId === room.youId;
  const readyCount = room.players.filter((p) => p.ready).length;
  const alone = room.players.length < 2;
  const allReady = !alone && readyCount === room.players.length;

  const status = alone
    ? "Waiting for a friend to join"
    : allReady
      ? isHost
        ? "Everyone is ready"
        : "Everyone is ready. Waiting for the host to start."
      : `${readyCount} of ${room.players.length} ready`;

  return (
    <div className="flex flex-1 flex-col justify-between gap-8 pt-sk-md">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div>
          <h1 className="mb-3.5 text-sk-heading font-semibold">Your room code</h1>
          <div role="img" aria-label={[...room.code].join(" ")} className="flex gap-2.5">
            {[...room.code].map((char, i) => (
              <span
                key={i}
                className="grid h-24 w-[clamp(48px,9vw,92px)] place-items-center rounded-sk-tile bg-sk-accent pb-2.5 text-[44px] font-semibold text-sk-on-accent shadow-sk-card"
              >
                {char}
              </span>
            ))}
          </div>
        </div>
        <CopyLink />
      </div>

      <section>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-sk-heading font-semibold">Players</h2>
          <span aria-live="polite" className="text-sk-ink-muted">
            {status}
          </span>
        </div>
        <ul
          className={clsx(
            panelClass,
            "grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4 p-[18px] pb-[25px]"
          )}
        >
          {Array.from({ length: MAX_PLAYERS }, (_, i) => {
            const player = room.players[i];
            return <Seat key={i} player={player} you={player?.id === room.youId} />;
          })}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-[18px]">
        <div>
          <div className="mb-2 font-medium">
            Race text{!isHost && <span className="text-sk-ink-muted">, picked by the host</span>}
          </div>
          <OptionGroup
            label="Race text"
            options={RACE_TEXTS}
            value={room.text}
            onChange={client.setText}
            disabled={!isHost}
          />
        </div>
        <div className="flex flex-wrap items-center gap-sk-sm">
          <Link
            to="/multiplayer"
            className="sk-link mr-2.5 inline-flex min-h-sk-size-option items-center"
          >
            Leave room
          </Link>
          <Button size="lg" onClick={() => client.setReady(!you?.ready)}>
            {you?.ready ? "Not ready" : "I'm ready"}
          </Button>
          {isHost && (
            <Button
              key={String(allReady)}
              size="lg"
              variant="accent"
              disabled={!allReady}
              className={allReady ? "animate-sk-pop" : undefined}
              onClick={client.startRace}
            >
              Start race
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
