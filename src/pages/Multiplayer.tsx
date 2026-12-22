import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import RequireUser from "@/components/RequireUser";
import { Button } from "@/components/sk/Button";
import { OptionGroup } from "@/components/sk/Option";
import { Loading, Skeleton } from "@/components/sk/Skeleton";
import PageTitle from "@/components/sk/PageTitle";
import { panelClass } from "@/components/sk/styles";
import { raceClient } from "@/features/race/client";
import { ordinal } from "@/features/race/players";
import {
  cleanRoomCode,
  RACE_TEXTS,
  ROOM_CODE_LENGTH,
  type RaceClient,
  type RaceText,
  type RecentRace,
} from "@/features/race/types";
import { dateTimeLabel } from "@/features/stats/aggregate";

const errorText = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong. Please try again.";

const headingClass = "text-sk-heading font-semibold";

/** Five key caps that fill in as the code is typed into the input on top. */
function CodeInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (code: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="relative rounded-sk-field focus-within:[&_[data-next]]:shadow-sk-ring">
      <div aria-hidden="true" className="flex gap-2.5">
        {Array.from({ length: ROOM_CODE_LENGTH }, (_, i) => (
          <span
            key={i}
            data-next={i === value.length || undefined}
            className={clsx(
              "grid h-[84px] min-w-0 flex-1 place-items-center rounded-sk-tile text-[34px] font-semibold transition-[transform,background-color] duration-(--sk-duration-press) ease-sk-out",
              value[i]
                ? "translate-y-[5px] bg-sk-accent text-sk-on-accent"
                : "bg-sk-cap pb-2 text-sk-ink shadow-sk-option"
            )}
          >
            {value[i]}
          </span>
        ))}
      </div>
      <input
        aria-label="Room code"
        aria-describedby="code-help"
        disabled={disabled}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(cleanRoomCode(e.target.value))}
        className="absolute inset-0 size-full cursor-text rounded-sk-field bg-transparent text-sk-ui text-transparent caret-transparent selection:bg-transparent disabled:cursor-default"
      />
    </div>
  );
}

function RecentRaces({ client }: { client: RaceClient }) {
  const [races, setRaces] = useState<RecentRace[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let current = true;
    client.recentRaces().then(
      (list) => current && setRaces(list),
      (err: unknown) => current && setError(errorText(err))
    );
    return () => {
      current = false;
    };
  }, [client, attempt]);

  const retry = () => {
    setError("");
    setAttempt((n) => n + 1);
  };

  return (
    <section>
      <h2 className={headingClass}>Your recent races</h2>
      {error ? (
        <div role="alert" className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="text-sk-ink-error">{error}</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : !races ? (
        <Loading label="Loading your races…" className="mt-4 flex flex-col gap-5">
          {[0, 1, 2].map((row) => (
            <span key={row} className="flex gap-6">
              {["w-36", "w-44", "w-16", "w-20"].map((width) => (
                <Skeleton key={width} className={clsx("h-5", width)} />
              ))}
            </span>
          ))}
        </Loading>
      ) : races.length === 0 ? (
        <p className="mt-2.5 text-sk-ink-muted">Your races show up here after the first one.</p>
      ) : (
        <div className="mt-2.5 overflow-x-auto">
          <table className="sk-table min-w-[520px]">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Against</th>
                <th scope="col">Place</th>
                <th scope="col">Speed</th>
              </tr>
            </thead>
            <tbody>
              {races.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{dateTimeLabel(r.date, now)}</th>
                  <td>{r.against.join(", ")}</td>
                  <td>
                    {ordinal(r.place)} of {r.players}
                  </td>
                  <td>{r.wpm} wpm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Create or join a room. Without a client it is shown switched off. */
function Lobby({ client }: { client: RaceClient | null }) {
  const navigate = useNavigate();
  const [text, setText] = useState<RaceText>("words-25");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"create" | "join" | null>(null);
  const busy = pending !== null;
  const off = client === null;

  // Coming back here means you left the room.
  useEffect(() => client?.leaveRoom(), [client]);

  const enter = async (action: "create" | "join", getCode: Promise<string>) => {
    setError("");
    setPending(action);
    try {
      navigate(`/multiplayer/${await getCode}`);
    } catch (err) {
      setError(errorText(err));
      setPending(null);
    }
  };

  const join = (e: FormEvent) => {
    e.preventDefault();
    if (client && code.length === ROOM_CODE_LENGTH) void enter("join", client.joinRoom(code));
  };

  return (
    <div className="flex flex-col gap-10 pt-sk-md">
      <PageTitle title="Race your friends">
        {off
          ? "Racing friends is coming soon. Until then, you can practice on your own."
          : "Everyone types the same text. First to finish wins."}
      </PageTitle>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-6">
        <section className={clsx(panelClass, "flex flex-col justify-between gap-[26px] p-[26px]")}>
          <div>
            <h2 className={headingClass}>Create a room</h2>
            <p className="mt-2 mb-[18px] text-sk-panel-muted">
              Pick the text, then share the code.
            </p>
            <OptionGroup
              label="Race text"
              surface="panel"
              options={RACE_TEXTS}
              value={text}
              onChange={setText}
              disabled={off}
            />
          </div>
          <Button
            variant="accent"
            size="lg"
            className="w-full"
            busy={pending === "create"}
            disabled={off || busy}
            onClick={() => client && void enter("create", client.createRoom(text))}
          >
            {pending === "create" ? "Creating room…" : "Create room"}
          </Button>
        </section>

        <form
          onSubmit={join}
          className="flex flex-col justify-between gap-[26px] rounded-sk-case bg-sk-inset p-[26px]"
        >
          <div>
            <h2 className={headingClass}>Join with a code</h2>
            <p id="code-help" className="mt-2 mb-[18px] text-sk-ink-muted">
              Type the {ROOM_CODE_LENGTH} characters your friend sent you.
            </p>
            <CodeInput value={code} onChange={setCode} disabled={off} />
          </div>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            variant={code.length === ROOM_CODE_LENGTH ? "accent" : "plain"}
            busy={pending === "join"}
            disabled={off || busy || code.length < ROOM_CODE_LENGTH}
          >
            {pending === "join" ? "Joining…" : "Join room"}
          </Button>
        </form>
      </div>

      {error && (
        <p role="alert" className="text-sk-ink-error">
          {error}
        </p>
      )}
      {client && <RecentRaces client={client} />}
    </div>
  );
}

const Multiplayer = () =>
  raceClient ? (
    <RequireUser>
      <Lobby client={raceClient} />
    </RequireUser>
  ) : (
    <Lobby client={null} />
  );

export default Multiplayer;
