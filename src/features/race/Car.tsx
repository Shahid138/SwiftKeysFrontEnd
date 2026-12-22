import clsx from "clsx";

interface Props {
  initial?: string;
  /** Turns the wheels, in degrees. */
  spin?: number;
  className?: string;
}

/** Drawn in currentColor. */
export default function Car({ initial, spin = 0, className }: Props) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 92 47"
      className={clsx("block h-auto overflow-visible", className)}
    >
      <path
        fill="currentColor"
        d="M4 34V24Q4 18 10 17L20 15L30 5Q32 3 35 3H55Q58 3 60 5L70 15L83 18Q89 19 89 25V34Q89 37 86 37H7Q4 37 4 34Z"
      />
      <path className="fill-sk-accent-edge" d="M4 31H89V34Q89 37 86 37H7Q4 37 4 34Z" />
      <path className="fill-sk-on-accent" d="M27 15L34 8H43V15ZM47 8H54.500L61 15H47Z" />
      <rect className="fill-sk-flag" x="84" y="21" width="5" height="6" rx="2" />
      {initial && (
        <text
          className="fill-sk-on-accent text-[13px] font-semibold"
          x="46"
          y="29"
          textAnchor="middle"
        >
          {initial}
        </text>
      )}
      {[22, 70].map((x) => (
        <g
          key={x}
          className="origin-center transition-transform duration-(--sk-duration-swap) ease-sk-drive [transform-box:fill-box]"
          style={{ transform: `rotate(${spin}deg)` }}
        >
          <circle className="fill-sk-road stroke-sk-flag" cx={x} cy="37" r="8" strokeWidth="1.5" />
          <path
            className="stroke-sk-flag"
            d={`M${x} 32V42M${x - 5} 37H${x + 5}`}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
