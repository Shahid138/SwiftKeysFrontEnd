import { useEffect } from "react";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { ButtonLink } from "@/components/sk/Button";
import { panelClass } from "@/components/sk/styles";
import Keyboard, { type KeyTone } from "@/features/keyboard/Keyboard";
import { usePressedKey } from "@/features/keyboard/usePressedKey";
import Lane from "@/features/race/Lane";
import { loadConfig, saveConfig } from "@/features/typing/storage";
import type { TestMode } from "@/features/typing/types";

const MODES: { mode: TestMode; text: string }[] = [
  { mode: "time", text: "15 to 120 seconds against the clock" },
  { mode: "words", text: "A set of 10, 25, 50 or 100 words" },
  { mode: "quote", text: "Lines from books and well-known sayings" },
  { mode: "custom", text: "Paste in any text you want to practice" },
];

const LANES = [
  { color: "text-sk-player-1", progress: 0.72 },
  { color: "text-sk-player-2", progress: 0.54 },
  { color: "text-sk-player-3", progress: 0.36 },
];

const HEAT_FACES = [
  "bg-sk-heat-0 text-sk-key-ink",
  "bg-sk-heat-1 text-sk-key-ink",
  "bg-sk-heat-2 text-sk-key-ink",
  "bg-sk-heat-4 text-sk-on-key-bad",
];
const HEAT_KEYS = [..."ASDFGHJKL"].map((letter, i) => ({
  letter,
  face: HEAT_FACES[[1, 0, 0, 1, 3, 2, 0, 0, 1][i]],
}));

const NAME = "swiftkeys";
const NAME_TONES = Object.fromEntries([...NAME].map((k): [string, KeyTone] => [k, "hit"]));

const headingClass = "text-sk-heading font-semibold";

/** The keyboard types the name once when the page opens. */
function NameKeyboard() {
  const { pressed, press } = usePressedKey();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers = [...NAME].map((k, i) => window.setTimeout(() => press(k), 700 + i * 190));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [press]);

  return <Keyboard tones={NAME_TONES} pressed={pressed} />;
}

const Home = () => (
  <div className="flex flex-col gap-sk-2xl">
    <section className="flex flex-col gap-[34px] pt-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <h1 className="max-w-[620px] flex-[1_1_460px] text-sk-hero font-semibold text-balance max-sk:basis-full max-sk:text-[44px]">
          Master your typing skills
        </h1>
        <div className="max-w-[400px] flex-[1_1_320px] max-sk:basis-full">
          <p className="mb-5 text-(length:--sk-text-field) leading-[1.45] text-sk-ink-muted">
            Practice typing, challenge friends, and track improvements with real-time stats.
          </p>
          <div className="flex flex-wrap gap-sk-sm">
            <ButtonLink to="/type" variant="accent" size="lg">
              Start typing
            </ButtonLink>
            <ButtonLink to="/multiplayer" size="lg">
              Race a friend
            </ButtonLink>
          </div>
        </div>
      </div>
      <NameKeyboard />
    </section>

    <section className="flex flex-col gap-[26px]">
      <h2 className={headingClass}>Four ways to practice</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-[22px]">
        {MODES.map(({ mode, text }) => (
          <Link
            key={mode}
            to="/type"
            onClick={() => saveConfig({ ...loadConfig(), mode })}
            className="flex min-h-44 flex-col justify-between gap-[34px] rounded-sk-card bg-sk-cap px-5 pt-[18px] pb-[26px] shadow-sk-card transition-transform duration-(--sk-duration-press) ease-sk-out active:translate-y-[3px]"
          >
            <span className="text-sk-stat font-semibold">{mode}</span>
            <span className="text-sk-ink-muted">{text}</span>
          </Link>
        ))}
      </div>
    </section>

    <section className="flex flex-wrap items-center justify-between gap-x-16 gap-y-7">
      <div className="max-w-[360px] flex-[1_1_300px]">
        <h2 className={headingClass}>Race your friends</h2>
        <p className="mt-3 mb-5 text-sk-ink-muted">
          Share a room code and type the same text. Your car drives as fast as you type.
        </p>
        <ButtonLink to="/multiplayer">Create a room</ButtonLink>
      </div>
      <div
        aria-hidden="true"
        className={clsx(panelClass, "flex min-w-0 flex-[2_1_420px] flex-col gap-3.5 p-[18px]")}
      >
        {LANES.map((lane) => (
          <Lane key={lane.color} {...lane} />
        ))}
      </div>
    </section>

    <section className="flex flex-wrap-reverse items-center justify-between gap-x-16 gap-y-7">
      <div
        aria-hidden="true"
        className={clsx(
          panelClass,
          "flex min-w-0 flex-[2_1_420px] gap-sk-key-gap p-[18px] max-sk:gap-1 max-sk:p-3"
        )}
      >
        {HEAT_KEYS.map(({ letter, face }) => (
          <span
            key={letter}
            className={clsx(
              "grid h-16 min-w-0 flex-1 place-items-center rounded-sk-key pb-1.5 text-sk-brand font-medium shadow-sk-key",
              face
            )}
          >
            {letter}
          </span>
        ))}
      </div>
      <div className="max-w-[360px] flex-[1_1_300px]">
        <h2 className={headingClass}>Find the keys that slow you down</h2>
        <p className="mt-3 mb-5 text-sk-ink-muted">
          Statistics turns your keyboard into a map of your mistakes. The redder the key, the more
          you miss it.
        </p>
        <ButtonLink to="/stats">See statistics</ButtonLink>
      </div>
    </section>

    <footer className="flex flex-wrap justify-between gap-x-7 gap-y-2 border-t-2 border-sk-line pt-[18px] text-sk-ink-muted">
      <span>SwiftKeys</span>
      <span className="flex gap-6 text-sk-ink">
        <Link to="/type">Type</Link>
        <Link to="/multiplayer">Multiplayer</Link>
        <Link to="/stats">Statistics</Link>
      </span>
    </footer>
  </div>
);

export default Home;
