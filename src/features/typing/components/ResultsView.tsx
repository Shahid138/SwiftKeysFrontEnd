import { motion } from "motion/react";
import { ChevronRight, Crown, History, Repeat, Trash2 } from "lucide-react";
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { finalStats } from "../stats";
import type { PerSecondPoint, TestResult } from "../types";

type Stats = ReturnType<typeof finalStats>;

const ACCENT = "rgb(59,207,161)";

function Stat({
  label,
  value,
  sub,
  big,
}: {
  label: string;
  value: string | number;
  sub?: string;
  big?: boolean;
}) {
  return (
    <div title={sub}>
      <div className={`text-neutral-500 ${big ? "text-2xl" : "text-sm"}`}>{label}</div>
      <div
        className={`${big ? "text-6xl text-[rgb(59,207,161)]" : "text-2xl text-neutral-100"} leading-tight`}
      >
        {value}
      </div>
    </div>
  );
}

function ErrorMark({ cx, cy, payload }: { cx?: number; cy?: number; payload?: PerSecondPoint }) {
  if (!payload?.errors || cx === undefined || cy === undefined) return <g />;
  const r = 3.5;
  return (
    <g stroke="#ef4444" strokeWidth={2} strokeLinecap="round">
      <line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} />
      <line x1={cx - r} y1={cy + r} x2={cx + r} y2={cy - r} />
    </g>
  );
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: PerSecondPoint }[];
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-neutral-700 bg-neutral-900/95 px-3 py-2 text-xs">
      <div className="mb-1 text-neutral-400">second {p.second}</div>
      <div style={{ color: ACCENT }}>wpm {p.wpm}</div>
      <div className="text-neutral-400">raw {p.raw}</div>
      {p.errors ? <div className="text-red-400">errors {p.errors}</div> : null}
    </div>
  );
}

interface Props {
  stats: Stats;
  label: string;
  source?: string;
  isPb: boolean;
  previousBest?: number;
  history: TestResult[];
  onNext: () => void;
  onRepeat: () => void;
  onClearHistory: () => void;
}

export default function ResultsView({
  stats,
  label,
  source,
  isPb,
  previousBest,
  history,
  onNext,
  onRepeat,
  onClearHistory,
}: Props) {
  const { chars } = stats;
  const recent = history.slice(0, 10);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full"
    >
      <div className="grid gap-8 md:grid-cols-[180px_1fr]">
        <div className="flex flex-row gap-10 md:flex-col md:gap-4">
          <div>
            <Stat label="wpm" value={Math.round(stats.wpm)} sub={`${stats.wpm} wpm`} big />
            {isPb && (
              <div className="mt-1 flex items-center gap-1 text-sm text-amber-400">
                <Crown size={14} /> new personal best
              </div>
            )}
            {!isPb && previousBest !== undefined && (
              <div className="mt-1 text-sm text-neutral-500">pb {Math.round(previousBest)}</div>
            )}
          </div>
          <Stat
            label="acc"
            value={`${Math.round(stats.accuracy)}%`}
            sub={`${stats.accuracy}% accuracy`}
            big
          />
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={stats.series} margin={{ top: 10, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="#262626" vertical={false} />
              <XAxis
                dataKey="second"
                stroke="#525252"
                tick={{ fill: "#737373", fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                yAxisId="wpm"
                stroke="#525252"
                tick={{ fill: "#737373", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <YAxis
                yAxisId="err"
                orientation="right"
                stroke="#525252"
                tick={{ fill: "#737373", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                width={30}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#404040" }} />
              <Line
                yAxisId="wpm"
                type="monotone"
                dataKey="raw"
                stroke="#525252"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="wpm"
                type="monotone"
                dataKey="wpm"
                stroke={ACCENT}
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Scatter
                yAxisId="err"
                dataKey="errors"
                shape={<ErrorMark />}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="test type" value={label} sub={source} />
        <Stat label="raw" value={Math.round(stats.raw)} sub={`${stats.raw} raw wpm`} />
        <Stat
          label="characters"
          value={`${chars.correct}/${chars.incorrect}/${chars.extra}/${chars.missed}`}
          sub="correct / incorrect / extra / missed"
        />
        <Stat
          label="consistency"
          value={`${stats.consistency}%`}
          sub="steadiness of your speed second to second"
        />
        <Stat label="time" value={`${Math.round(stats.duration)}s`} sub={`${stats.duration}s`} />
      </div>

      {source && <p className="mt-4 text-sm text-neutral-500">— {source}</p>}

      {stats.missed.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-sm text-neutral-500">most missed</span>
          {stats.missed.map(([key, count]) => (
            <span key={key} className="rounded-md bg-neutral-900 px-2 py-1 text-sm">
              <span className="text-red-400">{key === " " ? "space" : key}</span>
              <span className="ml-1.5 text-neutral-500">×{count}</span>
            </span>
          ))}
        </div>
      )}

      <div className="mt-8 flex items-center justify-center gap-3">
        <button
          onClick={onNext}
          className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-neutral-400 transition hover:bg-neutral-900 hover:text-neutral-100"
        >
          next test <ChevronRight size={16} />
        </button>
        <button
          onClick={onRepeat}
          className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-neutral-400 transition hover:bg-neutral-900 hover:text-neutral-100"
        >
          <Repeat size={15} /> repeat
        </button>
      </div>

      {recent.length > 0 && (
        <div className="mt-10 pb-10">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-neutral-400">
              <History size={16} /> recent tests
            </div>
            <button
              onClick={onClearHistory}
              className="flex items-center gap-1 text-xs text-neutral-600 transition hover:text-red-400"
            >
              <Trash2 size={13} /> clear history
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-neutral-500">
                  <th className="py-2 pr-4 font-normal">wpm</th>
                  <th className="py-2 pr-4 font-normal">raw</th>
                  <th className="py-2 pr-4 font-normal">acc</th>
                  <th className="py-2 pr-4 font-normal">consistency</th>
                  <th className="py-2 pr-4 font-normal">test</th>
                  <th className="py-2 font-normal">date</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r, i) => (
                  <tr key={r.id} className={i % 2 === 0 ? "bg-neutral-900/60" : ""}>
                    <td className="rounded-l-md py-2 pl-2 pr-4 text-neutral-100">
                      {Math.round(r.wpm)}
                    </td>
                    <td className="py-2 pr-4 text-neutral-400">{Math.round(r.raw)}</td>
                    <td className="py-2 pr-4 text-neutral-400">{Math.round(r.accuracy)}%</td>
                    <td className="py-2 pr-4 text-neutral-400">{r.consistency}%</td>
                    <td className="py-2 pr-4 text-neutral-400">{r.label}</td>
                    <td className="rounded-r-md py-2 pr-2 text-neutral-500">
                      {new Date(r.date).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
