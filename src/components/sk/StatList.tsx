import clsx from "clsx";

interface Props {
  stats: { label: string; value: string }[];
  className?: string;
}

/** A row of labelled numbers. */
export default function StatList({ stats, className }: Props) {
  return (
    <dl className={clsx("flex flex-wrap gap-x-9 gap-y-3 text-sk-ui text-sk-ink-muted", className)}>
      {stats.map((s) => (
        <div key={s.label}>
          <dt>{s.label}</dt>
          <dd className="mt-1 text-sk-stat font-medium text-sk-ink">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
