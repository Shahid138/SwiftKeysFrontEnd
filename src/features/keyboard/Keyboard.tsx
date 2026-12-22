import type { CSSProperties, ReactNode } from "react";
import clsx from "clsx";
import { fingerOf, ROWS } from "./layout";

export type KeyTone = "hit" | "next" | "bad" | "heat-1" | "heat-2" | "heat-3" | "heat-4";

const TONES: Record<KeyTone, string> = {
  hit: "bg-sk-key-hit text-sk-key-hit-ink",
  next: "bg-sk-key-next text-sk-key-next-ink",
  bad: "bg-sk-key-bad text-sk-on-key-bad",
  "heat-1": "bg-sk-heat-1 text-sk-key-ink",
  "heat-2": "bg-sk-heat-2 text-sk-key-ink",
  "heat-3": "bg-sk-heat-3 text-sk-key-ink",
  "heat-4": "bg-sk-heat-4 text-sk-on-key-bad",
};

const FINGER_FACES = ["", "bg-sk-finger-1", "bg-sk-finger-2", "bg-sk-finger-3", "bg-sk-finger-4"];

function faceOf(key: string): string {
  if (key.length > 1) return "bg-sk-key-mod text-sk-key-mod-ink";
  return `${FINGER_FACES[fingerOf(key)] || "bg-sk-key"} text-sk-key-ink`;
}

export interface PressedKey {
  key: string;
  ok: boolean;
}

interface Props {
  /** Color for single keys, by key. */
  tones?: Partial<Record<string, KeyTone>>;
  /** Times a key was missed, shown on the key. */
  counts?: Partial<Record<string, number>>;
  pressed?: PressedKey | null;
  dimmed?: boolean;
  /** Runs a wave over the keys once. */
  wave?: boolean;
  /** Hide the keys when the person turned the keyboard off. */
  hideable?: boolean;
  /** Controls shown as the top row. */
  children?: ReactNode;
}

export default function Keyboard({
  tones = {},
  counts = {},
  pressed,
  dimmed,
  wave,
  hideable,
  children,
}: Props) {
  return (
    <div className="on-panel relative flex w-full flex-col gap-sk-key-gap rounded-sk-case bg-sk-case p-sk-case shadow-sk-case max-sk:rounded-sk-tile max-sk:p-2">
      {children}
      <div
        aria-hidden="true"
        className={clsx(
          "flex flex-col gap-sk-key-gap max-sk:gap-[3px]",
          hideable && "keys-off:hidden"
        )}
      >
        {ROWS.map((row, r) => (
          <div key={r} className="flex gap-sk-key-gap max-sk:gap-[3px]">
            {row.map(({ key, units }, c) => {
              const down = pressed?.key === key;
              const tone = down ? (pressed.ok ? "hit" : "bad") : tones[key];
              const label = key === " " ? "" : key.length > 1 ? key : key.toUpperCase();
              const count = counts[key];
              const style: CSSProperties = {
                flex: `${units} ${units} 0`,
                animationDelay: wave ? `${c * 28 + r * 18}ms` : undefined,
              };
              return (
                <div
                  key={c}
                  style={style}
                  className={clsx(
                    "grid h-sk-size-key min-w-0 place-items-center overflow-hidden rounded-sk-key pb-[5px] font-medium whitespace-nowrap max-sk:h-[34px] max-sk:text-[10px]",
                    "transition-[opacity,background-color,transform] duration-(--sk-duration-press) ease-sk-out",
                    key.length > 1 ? "text-[14px]" : "text-[17px]",
                    tone ? TONES[tone] : faceOf(key),
                    down ? "translate-y-1 shadow-sk-key-down" : "shadow-sk-key",
                    dimmed && "opacity-40",
                    wave && "animate-sk-wave"
                  )}
                >
                  {label}
                  {count ? ` ×${count}` : ""}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
