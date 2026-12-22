import { Link } from "react-router-dom";
import { Button } from "@/components/sk/Button";
import StatList from "@/components/sk/StatList";
import { keyName } from "@/features/keyboard/layout";
import type { FinalStats } from "../stats";

interface Props {
  stats: FinalStats;
  source?: string;
  /** How this run compares with earlier ones. */
  verdict: string;
  /** Missed keys with counts, most missed first. */
  missed: [key: string, count: number][];
  onNext: () => void;
  onRepeat: () => void;
}

export default function ResultsView({ stats, source, verdict, missed, onNext, onRepeat }: Props) {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
        <div className="animate-sk-rise" role="status">
          <div className="text-sk-score font-semibold tabular-nums max-sk:text-[84px]">
            {Math.round(stats.wpm)}
            <span className="text-[28px] font-medium tracking-normal"> wpm</span>
          </div>
          <p className="mt-3.5 text-sk-ink-muted">{verdict}</p>
        </div>
        <StatList
          className="animate-sk-rise [animation-delay:80ms]"
          stats={[
            { label: "Accuracy", value: `${Math.round(stats.accuracy)}%` },
            { label: "Raw", value: `${Math.round(stats.raw)}` },
            { label: "Consistency", value: `${stats.consistency}%` },
            { label: "Time", value: `${Math.round(stats.duration)}s` },
          ]}
        />
      </div>

      <div className="mt-[26px] flex animate-sk-rise flex-wrap items-center justify-between gap-x-6 gap-y-3.5 [animation-delay:160ms]">
        <div>
          {missed.length > 0 ? (
            <>
              <span className="keys-off:hidden">The keys you missed are red on the keyboard.</span>
              <span className="hidden flex-wrap gap-x-3.5 gap-y-1 keys-off:flex">
                <span>Missed</span>
                {missed.slice(0, 6).map(([key, count]) => (
                  <span key={key}>
                    <span className="font-semibold">{keyName(key)}</span> ×{count}
                  </span>
                ))}
              </span>
            </>
          ) : (
            <span>Clean run, no missed keys.</span>
          )}
          {source && <span className="text-sk-ink-muted"> Text by {source}.</span>}
        </div>
        <div className="flex flex-wrap items-center gap-sk-sm">
          <Link to="/stats" className="sk-link mr-2 inline-flex min-h-sk-size-option items-center">
            All statistics
          </Link>
          <Button onClick={onRepeat}>Repeat this text</Button>
          <Button variant="accent" onClick={onNext}>
            Next test
          </Button>
        </div>
      </div>
    </div>
  );
}
