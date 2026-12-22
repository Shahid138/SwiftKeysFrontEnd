import { useMemo, useState } from "react";
import clsx from "clsx";
import { Button, ButtonLink } from "@/components/sk/Button";
import { OptionGroup } from "@/components/sk/Option";
import StatList from "@/components/sk/StatList";
import Keyboard from "@/features/keyboard/Keyboard";
import { keyName } from "@/features/keyboard/layout";
import {
  dailySpeed,
  dateTimeLabel,
  filterResults,
  heatTone,
  keyMissRates,
  personalBests,
  startOfDay,
  summarize,
  type Kind,
} from "@/features/stats/aggregate";
import SpeedChart from "@/features/stats/SpeedChart";
import { historyStore } from "@/features/typing/storage";
import type { TestResult } from "@/features/typing/types";
import { useLocalStore } from "@/lib/useLocalStore";

const RANGES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 0, label: "all time" },
];

const KINDS: { value: Kind; label: string }[] = [
  { value: "all", label: "all tests" },
  { value: "time", label: "time" },
  { value: "words", label: "words" },
  { value: "quote", label: "quote" },
];

const HEAT_SCALE = ["bg-sk-heat-0", "bg-sk-heat-1", "bg-sk-heat-2", "bg-sk-heat-3", "bg-sk-heat-4"];

const PAGE_SIZE = 8;

const headingClass = "text-sk-heading font-semibold";

function typingTime(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function SpeedSection({
  results,
  days,
  now,
}: {
  results: TestResult[];
  days: number;
  now: number;
}) {
  const totals = summarize(results);
  const points = dailySpeed(results);
  const today = startOfDay(now);
  const from = days ? startOfDay(now, days - 1) : points[0].day;

  return (
    <section className="flex flex-col gap-[26px]">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-[18px]">
        <div className="text-[104px] leading-[0.9] font-semibold tracking-[-0.03em] max-sk:text-[76px]">
          {totals.wpm}
          <span className="text-2xl font-medium tracking-normal"> wpm average</span>
        </div>
        <StatList
          stats={[
            { label: "Best", value: `${totals.best} wpm` },
            { label: "Accuracy", value: `${totals.accuracy}%` },
            { label: "Tests", value: `${totals.tests}` },
            { label: "Time typing", value: typingTime(totals.seconds) },
          ]}
        />
      </div>
      <div>
        <div className="mb-3 font-medium">Average speed per day, in wpm</div>
        <SpeedChart points={points} from={from} now={today} />
      </div>
    </section>
  );
}

function MissedKeysSection({ results }: { results: TestResult[] }) {
  const rates = keyMissRates(results);
  const weakest = rates.filter((r) => r.rate > 0).slice(0, 3);

  const text = !rates.length
    ? "Finish a few more tests and your weak keys will show up here."
    : !weakest.length
      ? "No missed keys in these tests."
      : `${weakest.map((r) => `${keyName(r.key)} (${r.rate}%)`).join(", ")} ${
          weakest.length === 1 ? "is your weakest key." : "are your weakest keys."
        }`;

  return (
    <section className="flex flex-col gap-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className={headingClass}>Keys you miss most</h2>
          <p className="mt-1.5 text-sk-ink-muted">{text}</p>
        </div>
        <div className="flex items-center gap-2 text-sk-caption text-sk-ink-muted">
          <span>0% missed</span>
          <span aria-hidden="true" className="flex gap-1">
            {HEAT_SCALE.map((c) => (
              <span
                key={c}
                className={clsx(
                  "h-6 w-[30px] rounded-sk-bar shadow-[inset_0_0_0_1px_var(--sk-accent-edge)]",
                  c
                )}
              />
            ))}
          </span>
          <span>8% or more</span>
        </div>
      </div>
      <Keyboard tones={Object.fromEntries(rates.map((r) => [r.key, heatTone(r.rate)]))} />
    </section>
  );
}

function BestsSection({ results }: { results: TestResult[] }) {
  return (
    <section className="flex flex-col gap-[18px]">
      <h2 className={headingClass}>Personal bests</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(118px,40%),1fr))] gap-sk-sm">
        {personalBests(results).map(({ label, wpm }) => (
          <div
            key={label}
            className={clsx(
              "flex min-h-28 flex-col justify-between rounded-sk-tile px-3.5 pt-3 pb-[22px]",
              wpm === null ? "border-2 border-sk-line" : "bg-sk-cap shadow-sk-card"
            )}
          >
            <span className="text-sk-caption">{label}</span>
            <span className="text-[34px] leading-none font-semibold">{wpm ?? "–"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function RecentTests({ results, now }: { results: TestResult[]; now: number }) {
  const [shown, setShown] = useState(PAGE_SIZE);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className={headingClass}>Recent tests</h2>
        <span className="text-sk-ink-muted">
          {Math.min(shown, results.length)} of {results.length}
        </span>
      </div>
      <div className="mt-2 overflow-x-auto">
        <table className="sk-table min-w-[640px]">
          <thead>
            <tr>
              <th scope="col">Speed</th>
              <th scope="col">Raw</th>
              <th scope="col">Accuracy</th>
              <th scope="col">Consistency</th>
              <th scope="col">Test</th>
              <th scope="col">Date</th>
            </tr>
          </thead>
          <tbody>
            {results.slice(0, shown).map((r) => (
              <tr key={r.id}>
                <th scope="row">
                  <span className="font-semibold">{Math.round(r.wpm)} wpm</span>
                </th>
                <td>{Math.round(r.raw)}</td>
                <td>{Math.round(r.accuracy)}%</td>
                <td>{r.consistency}%</td>
                <td>{r.label}</td>
                <td>{dateTimeLabel(r.date, now)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {results.length > shown && (
        <Button className="mt-4" onClick={() => setShown((n) => n + PAGE_SIZE)}>
          Show more tests
        </Button>
      )}
    </section>
  );
}

const Statistics = () => {
  const history = useLocalStore(historyStore);
  const [days, setDays] = useState(30);
  const [kind, setKind] = useState<Kind>("all");
  const [now] = useState(() => Date.now());

  const results = useMemo(
    () => filterResults(history, { days: days || null, kind }, now),
    [history, days, kind, now]
  );

  return (
    <div className="flex flex-col gap-sk-xl pt-sk-md">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-[18px]">
        <h1 className="text-sk-title font-semibold max-sk:text-[44px]">Statistics</h1>
        {history.length > 0 && (
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <OptionGroup label="Date range" options={RANGES} value={days} onChange={setDays} />
            <OptionGroup label="Test type" options={KINDS} value={kind} onChange={setKind} />
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div>
          <p className="mb-5 max-w-[560px] text-sk-lead text-sk-ink-muted">
            Your speed, accuracy and weak keys show up here after your first test. Results are saved
            on this device.
          </p>
          <ButtonLink to="/type" variant="accent">
            Start typing
          </ButtonLink>
        </div>
      ) : (
        <>
          {results.length > 0 ? (
            <>
              <SpeedSection results={results} days={days} now={now} />
              <MissedKeysSection results={results} />
            </>
          ) : (
            <p className="text-sk-lead text-sk-ink-muted">
              No tests match. Try a longer date range or another test type.
            </p>
          )}
          <BestsSection results={history} />
          {results.length > 0 && (
            <RecentTests key={`${days}-${kind}`} results={results} now={now} />
          )}
        </>
      )}
    </div>
  );
};

export default Statistics;
