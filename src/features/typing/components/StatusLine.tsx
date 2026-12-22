interface Props {
  count: string;
  countLabel: string;
  /** Null hides the numbers, for people who turned live stats off. */
  live: { wpm: number; accuracy: number } | null;
  hint: string;
}

/** The line above the text: time or words left, live stats and a hint. */
export default function StatusLine({ count, countLabel, live, hint }: Props) {
  return (
    <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-x-7 gap-y-1 text-sk-ink-muted">
      <div className="flex flex-wrap items-baseline gap-x-7 tabular-nums max-sk:gap-x-4 max-sk:text-sk-ui">
        <span className="whitespace-nowrap">
          <span className="text-sk-count font-semibold text-sk-ink">{count}</span> {countLabel}
        </span>
        <span className="whitespace-nowrap">
          <span className="font-semibold text-sk-ink">{live ? live.wpm : "–"}</span> wpm
        </span>
        <span className="whitespace-nowrap">
          <span className="font-semibold text-sk-ink">{live ? `${live.accuracy}%` : "–"}</span>{" "}
          accuracy
        </span>
      </div>
      <span aria-live="polite">{hint}</span>
    </div>
  );
}
