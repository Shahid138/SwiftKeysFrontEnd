import clsx from "clsx";
import Car from "./Car";

interface Props {
  /** Text color class for the car and bar. */
  color: string;
  /** 0 to 1. */
  progress: number;
  initial?: string;
  /** Plays once each time `beat` changes: a hop, or a skid on a typo. */
  move?: "hop" | "skid";
  beat?: number;
}

/** A strip of road with a car, and a progress bar under it. */
export default function Lane({ color, progress, initial, move, beat = 0 }: Props) {
  return (
    <span className={clsx("block", color)}>
      <span className="relative block h-[50px] overflow-hidden rounded-sk-key bg-sk-road">
        <span className="absolute top-1/2 right-[30px] left-3.5 mt-1 h-[3px] sk-lane-dashes" />
        <span className="absolute inset-y-0 right-1.5 w-[18px] sk-finish-line" />
        <span
          className="absolute bottom-[5px] left-0 w-full transition-transform duration-(--sk-duration-swap) ease-sk-drive"
          style={{ transform: `translateX(calc(${progress} * (100% - 78px)))` }}
        >
          <span
            key={beat} // remounting replays the animation
            className={clsx(
              "block w-[76px]",
              move === "hop" && "animate-sk-hop",
              move === "skid" && "animate-sk-skid"
            )}
          >
            <Car initial={initial} spin={Math.round(progress * 3200)} className="w-[76px]" />
          </span>
        </span>
      </span>
      <span className="mt-1.5 block h-2 overflow-hidden rounded-sk-bar bg-sk-panel-control">
        <span
          className="block h-full rounded-sk-bar bg-current transition-transform duration-(--sk-duration-swap) ease-sk-drive"
          style={{ transform: `translateX(${(progress - 1) * 100}%)` }}
        />
      </span>
    </span>
  );
}
