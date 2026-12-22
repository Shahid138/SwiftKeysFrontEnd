import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import RequireUser from "@/components/RequireUser";
import { Button } from "@/components/sk/Button";
import { OptionGroup } from "@/components/sk/Option";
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
  const [failed, setFailed] = useState(false);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let current = true;
    client.recentRaces().then(
      (list) => current && setRaces(list),
      () => current && setFailed(true)
    );
    return () => {
      current = false;
    };
  }, [client]);

  return (
    <section>
      <h2 className={headingClass}>Your recent races</h2>
      {failed ? (
        <p className="mt-2.5 text-sk-ink-error">We could not load your races. Try again later.</p>
      ) : races?.length === 0 ? (
        <p className="mt-2.5 text-sk-ink-muted">Your races show up here after the first one.</p>
      ) : (
        races && (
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
        )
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
  const [busy, setBusy] = useState(false);
  const off = client === null;

  // Coming back here means you left the room.
  useEffect(() => client?.leaveRoom(), [client]);

  const enter = async (getCode: Promise<string>) => {
    setError("");
    setBusy(true);
    try {
      navigate(`/multiplayer/${await getCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  };

  const join = (e: FormEvent) => {
    e.preventDefault();
    if (client && code.length === ROOM_CODE_LENGTH) void enter(client.joinRoom(code));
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
            disabled={off || busy}
            onClick={() => client && void enter(client.createRoom(text))}
          >
            Create room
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
            disabled={off || busy || code.length < ROOM_CODE_LENGTH}
          >
            Join room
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
  raceClient?.requiresAccount ? (
    <RequireUser>
      <Lobby client={raceClient} />
    </RequireUser>
  ) : (
    <Lobby client={raceClient} />
  );

export default Multiplayer;
