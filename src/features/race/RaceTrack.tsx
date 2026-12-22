import { useEffect, useMemo, useReducer, useRef } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { Button } from "@/components/sk/Button";
import StatList from "@/components/sk/StatList";
import { panelClass } from "@/components/sk/styles";
import StatusLine from "@/features/typing/components/StatusLine";
import TypingInput from "@/features/typing/components/TypingInput";
import WordsDisplay from "@/features/typing/components/WordsDisplay";
import { engineReducer, initialEngine, type EngineState } from "@/features/typing/engine";
import { finalStats, liveStats, raceProgress } from "@/features/typing/stats";
import { settingsStore } from "@/features/typing/storage";
import { useTypingInput } from "@/features/typing/useTypingInput";
import { useLocalStore } from "@/lib/useLocalStore";
import Car from "./Car";
import Lane from "./Lane";
import { byStanding, ordinal, playerColor } from "./players";
import type { RaceClient, RacePlayer, Room } from "./types";

function Countdown({ seconds }: { seconds: number }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-4 bg-sk-veil">
      <span role="status" className="sr-only">
        Race starts in {seconds}
      </span>
      {[3, 2, 1].map((n) => (
        <span
          key={n}
          aria-hidden="true"
          className={clsx(
            "grid size-[104px] place-items-center rounded-sk-dialog text-sk-title font-semibold transition-[transform,background-color] duration-(--sk-duration-caret) ease-sk-out",
            seconds <= n
              ? "translate-y-[7px] bg-sk-accent text-sk-on-accent"
              : "bg-sk-cap pb-2.5 text-sk-ink shadow-sk-card"
          )}
        >
          {n}
        </span>
      ))}
    </div>
  );
}

const PODIUM = [
  { rank: 1, height: "h-[126px]", delay: "[animation-delay:240ms]" },
  { rank: 0, height: "h-[156px]", delay: "[animation-delay:120ms]" },
  { rank: 2, height: "h-[100px]", delay: "" },
];

/** Top three, second place on the left. Players still typing show their distance. */
function Podium({ room, standings }: { room: Room; standings: RacePlayer[] }) {
  return (
    <ol className="flex flex-[0_1_420px] items-end gap-sk-sm">
      {PODIUM.map(({ rank, height, delay }) => {
        const player = standings[rank];
        if (!player) return null;
        const you = player.id === room.youId;
        return (
          <li key={rank} className={clsx("min-w-0 flex-1 animate-sk-rise", delay)}>
            <div
              className={clsx("mx-auto -mb-px w-[86px] max-w-[90%]", playerColor(room, player.id))}
            >
              <Car initial={player.name.charAt(0).toUpperCase()} className="w-full" />
            </div>
            <div
              className={clsx(
                "flex flex-col justify-between rounded-sk-card p-4 pb-5 shadow-sk-card",
                height,
                you ? "bg-sk-accent text-sk-on-accent" : "bg-sk-cap text-sk-ink"
              )}
            >
              <span className="text-[34px] leading-none font-semibold">
                {player.place ? ordinal(player.place) : `${Math.floor(player.progress * 100)}%`}
              </span>
              <span className="truncate font-medium">{player.name}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function RaceResult({
  room,
  engine,
  standings,
  client,
}: {
  room: Room;
  engine: EngineState;
  standings: RacePlayer[];
  client: RaceClient;
}) {
  const you = room.players.find((p) => p.id === room.youId);
  const place = you?.place;
  const over = room.phase === "finished";
  const alone = room.players.length < 2;
  // After a reload or when time runs out, this device has no complete race to measure.
  const stats = engine.status === "finished" ? finalStats(engine) : null;

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-6">
      <Podium room={room} standings={standings} />
      <div className="flex-[1_1_440px]">
        <h1 role="status" className="mb-[18px] text-sk-title font-semibold max-sk:text-[44px]">
          {!place
            ? over
              ? "Time's up"
              : "Finished!"
            : place === 1
              ? "You won!"
              : `You came ${ordinal(place)}`}
        </h1>
        <StatList
          className="animate-sk-rise [animation-delay:80ms]"
          stats={
            stats
              ? [
                  { label: "Speed", value: `${Math.round(stats.wpm)} wpm` },
                  { label: "Accuracy", value: `${Math.round(stats.accuracy)}%` },
                  { label: "Raw", value: `${Math.round(stats.raw)}` },
                  { label: "Consistency", value: `${stats.consistency}%` },
                  { label: "Time", value: `${Math.round(stats.duration)}s` },
                ]
              : [{ label: "Speed", value: `${you?.wpm ?? 0} wpm` }]
          }
        />
        <div className="mt-[22px] flex flex-wrap items-center gap-sk-sm">
          <Button variant="accent" disabled={!over || alone} onClick={client.rematch}>
            Rematch
          </Button>
          <Button disabled={!over} onClick={client.returnToLobby}>
            Back to room
          </Button>
          <Link
            to="/multiplayer"
            className="sk-link ml-2 inline-flex min-h-sk-size-option items-center"
          >
            Leave
          </Link>
          {!over && <span className="text-sk-ink-muted">Others are still typing.</span>}
          {over && alone && <span className="text-sk-ink-muted">Everyone else has left.</span>}
        </div>
      </div>
    </div>
  );
}

/** One race, from the countdown to the podium. Render with a key per round. */
export default function RaceTrack({ room, client }: { room: Room; client: RaceClient }) {
  const settings = useLocalStore(settingsStore);
  const [state, dispatch] = useReducer(engineReducer, undefined, () =>
    initialEngine(room.words, room.source, null, true)
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const counting = room.phase === "countdown";

  const { focused, inputProps } = useTypingInput({
    state,
    dispatch,
    sound: settings.sound,
    disabled: counting || room.phase === "finished",
  });

  useEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

  // The clock starts for everyone at once, not on the first key.
  const racing = room.phase === "racing";
  useEffect(() => {
    if (racing) dispatch({ type: "start", now: performance.now() });
  }, [racing]);

  const you = room.players.find((p) => p.id === room.youId);
  const typed = state.status === "finished";
  const done = typed || room.phase === "finished" || Boolean(you?.place);

  const running = state.status === "running" && !done;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => dispatch({ type: "tick", now: performance.now() }), 100);
    return () => window.clearInterval(id);
  }, [running]);

  const { progress, stuck } = raceProgress(state);
  const live = liveStats(state);

  // Tell the others about every step.
  useEffect(() => {
    if (running) client.sendProgress(progress);
  }, [running, progress, client]);

  const final = useMemo(() => (state.status === "finished" ? finalStats(state) : null), [state]);
  useEffect(() => {
    if (final) client.finishRace(final);
  }, [final, client]);

  // Your own lane comes from this device, so it never lags behind your typing.
  const players = room.players.map((p) =>
    p.id === room.youId && (typed || !done)
      ? { ...p, progress, wpm: final ? Math.round(final.wpm) : live.wpm }
      : p
  );
  const standings = [...players].sort(byStanding);

  const hint = counting
    ? "Get ready"
    : !focused
      ? "Click the text to keep typing."
      : stuck
        ? "Fix the typo to get moving."
        : "Go!";

  return (
    <div className="relative flex flex-1 flex-col justify-between gap-6">
      <TypingInput inputRef={inputRef} {...inputProps} />

      <div className="flex flex-1 flex-col justify-center">
        {done ? (
          <RaceResult room={room} engine={state} standings={standings} client={client} />
        ) : (
          <>
            <StatusLine
              count={`${state.typed.length}/${state.words.length}`}
              countLabel="words"
              live={live}
              hint={hint}
            />
            <div className="relative">
              <WordsDisplay
                words={state.words}
                typed={state.typed}
                input={state.input}
                status={state.status}
                smoothCaret={settings.smoothCaret}
              />
              {counting && <Countdown seconds={room.countdown} />}
            </div>
          </>
        )}
      </div>

      <div
        role="group"
        aria-label="Race progress"
        className={clsx(panelClass, "flex flex-col gap-3.5 px-5 pt-[18px] pb-5 shadow-sk-case")}
      >
        {(done ? standings : players).map((p) => {
          const you = p.id === room.youId;
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-x-[18px] gap-y-1.5">
              <span className={clsx("w-[92px] shrink-0 truncate", you && "font-semibold")}>
                {you ? "You" : p.name}
              </span>
              <span
                role="img"
                aria-label={`${you ? "You" : p.name}: ${Math.round(p.progress * 100)}% of the way`}
                className="min-w-0 flex-[1_1_260px] max-sk:order-3 max-sk:basis-full"
              >
                <Lane
                  color={playerColor(room, p.id)}
                  progress={p.progress}
                  initial={p.name.charAt(0).toUpperCase()}
                  beat={you ? state.keyLog.length : 0}
                  move={you && state.keyLog.length ? (stuck ? "skid" : "hop") : undefined}
                />
              </span>
              <span className="flex w-[124px] shrink-0 items-baseline justify-between tabular-nums max-sk:ml-auto">
                <span className="text-sk-brand font-semibold">
                  {p.place ? ordinal(p.place) : `${Math.floor(p.progress * 100)}%`}
                </span>
                <span className="text-sk-ui text-sk-panel-muted">{p.wpm} wpm</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
