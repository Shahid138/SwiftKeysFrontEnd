import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dayLabel, type DayPoint } from "./aggregate";

function ChartTooltip({
  active,
  payload,
  now,
}: {
  active?: boolean;
  payload?: readonly { payload?: DayPoint }[];
  now: number;
}) {
  const point = active ? payload?.[0]?.payload : undefined;
  if (!point) return null;
  return (
    <div className="rounded-sk-key bg-sk-panel px-3 py-2 text-sk-caption text-sk-panel-ink">
      {dayLabel(point.day, now)}: {point.wpm} wpm over {point.tests}{" "}
      {point.tests === 1 ? "test" : "tests"}
    </div>
  );
}

const tick = { fill: "var(--sk-ink-muted)", fontSize: 15 };

/** Average speed per day. `from` and `now` are the ends of the time axis. */
export default function SpeedChart({
  points,
  from,
  now,
}: {
  points: DayPoint[];
  from: number;
  now: number;
}) {
  const best = points.reduce((a, b) => (b.wpm > a.wpm ? b : a));
  const speeds = points.map((p) => p.wpm);
  const low = Math.max(0, Math.floor((Math.min(...speeds) - 3) / 10) * 10);
  const high = Math.ceil((best.wpm + 5) / 10) * 10;
  const steps = Array.from({ length: (high - low) / 10 + 1 }, (_, i) => low + i * 10);
  // A single day has no width: give the axis some, so the dot has a place.
  const domain = from < now ? [from, now] : [now - 1, now + 1];

  return (
    <div
      role="img"
      aria-label={`Daily average speed from ${dayLabel(from, now)} to today, best day ${best.wpm} wpm. The same tests are in the table below.`}
      className="h-[280px]"
    >
      <ResponsiveContainer initialDimension={{ width: 600, height: 280 }}>
        <LineChart
          data={points}
          margin={{ top: 24, right: 12, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <CartesianGrid stroke="var(--sk-line)" vertical={false} />
          <XAxis
            dataKey="day"
            type="number"
            scale="time"
            domain={domain}
            ticks={from < now ? [from, now] : [now]}
            tickFormatter={(day: number) => dayLabel(day, now)}
            tick={tick}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            interval={0}
            padding={{ left: 28, right: 48 }}
          />
          <YAxis
            domain={[low, high]}
            ticks={steps}
            interval="preserveStartEnd"
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip
            content={<ChartTooltip now={now} />}
            cursor={{ stroke: "var(--sk-line)" }}
            isAnimationActive={false}
          />
          <Line
            type="linear"
            dataKey="wpm"
            stroke="var(--sk-ink)"
            strokeWidth={2.5}
            strokeLinejoin="round"
            dot={false}
            activeDot={{ r: 6, fill: "var(--sk-ink)", stroke: "var(--sk-page)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={best.day}
            y={best.wpm}
            r={6}
            fill="var(--sk-ink)"
            stroke="var(--sk-page)"
            strokeWidth={2}
            label={{
              value: `Best day, ${best.wpm}`,
              position: "top",
              fill: "var(--sk-ink)",
              fontSize: 15,
              fontWeight: 500,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
