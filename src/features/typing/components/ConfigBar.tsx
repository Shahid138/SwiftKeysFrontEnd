import type { ReactNode } from "react";
import {
  AtSign,
  Clock,
  Eye,
  EyeOff,
  Hash,
  Pencil,
  Quote,
  Type,
  Volume2,
  VolumeX,
  Wrench,
} from "lucide-react";
import type { QuoteLength, Settings, TestConfig, TestMode } from "../types";

const TIMES = [15, 30, 60, 120];
const WORD_COUNTS = [10, 25, 50, 100];
const QUOTE_LENGTHS: QuoteLength[] = ["short", "medium", "long"];

function Pill({
  active,
  onClick,
  children,
  title,
}: {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm transition-colors ${
        active ? "text-[rgb(59,207,161)]" : "text-neutral-500 hover:text-neutral-200"
      }`}
    >
      {children}
    </button>
  );
}

const Divider = () => <div className="mx-1 h-5 w-1 rounded-full bg-neutral-800" />;

interface Props {
  config: TestConfig;
  settings: Settings;
  onChange: (patch: Partial<TestConfig>) => void;
  onSettingsChange: (patch: Partial<Settings>) => void;
  onEditCustom: () => void;
}

export default function ConfigBar({
  config,
  settings,
  onChange,
  onSettingsChange,
  onEditCustom,
}: Props) {
  const modes: { mode: TestMode; label: string; icon: ReactNode }[] = [
    { mode: "time", label: "time", icon: <Clock size={14} /> },
    { mode: "words", label: "words", icon: <Type size={14} /> },
    { mode: "quote", label: "quote", icon: <Quote size={14} /> },
    { mode: "custom", label: "custom", icon: <Wrench size={14} /> },
  ];
  const hasModifiers = config.mode === "time" || config.mode === "words";

  return (
    <div className="flex flex-wrap items-center justify-center gap-y-2">
      <div className="flex flex-wrap items-center justify-center rounded-lg bg-neutral-900/80 px-2 py-1.5">
        {hasModifiers && (
          <>
            <Pill
              active={config.punctuation}
              onClick={() => onChange({ punctuation: !config.punctuation })}
            >
              <AtSign size={14} /> punctuation
            </Pill>
            <Pill active={config.numbers} onClick={() => onChange({ numbers: !config.numbers })}>
              <Hash size={14} /> numbers
            </Pill>
            <Divider />
          </>
        )}

        {modes.map((m) => (
          <Pill
            key={m.mode}
            active={config.mode === m.mode}
            onClick={() => onChange({ mode: m.mode })}
          >
            {m.icon} {m.label}
          </Pill>
        ))}

        <Divider />

        {config.mode === "time" &&
          TIMES.map((t) => (
            <Pill key={t} active={config.time === t} onClick={() => onChange({ time: t })}>
              {t}
            </Pill>
          ))}
        {config.mode === "words" &&
          WORD_COUNTS.map((c) => (
            <Pill
              key={c}
              active={config.wordCount === c}
              onClick={() => onChange({ wordCount: c })}
            >
              {c}
            </Pill>
          ))}
        {config.mode === "quote" &&
          QUOTE_LENGTHS.map((l) => (
            <Pill
              key={l}
              active={config.quoteLength === l}
              onClick={() => onChange({ quoteLength: l })}
            >
              {l}
            </Pill>
          ))}
        {config.mode === "custom" && (
          <Pill onClick={onEditCustom}>
            <Pencil size={14} /> edit text
          </Pill>
        )}
      </div>

      <div className="ml-2 flex items-center rounded-lg bg-neutral-900/80 px-1 py-1.5">
        <Pill
          title={settings.sound ? "Key sounds on" : "Key sounds off"}
          active={settings.sound}
          onClick={() => onSettingsChange({ sound: !settings.sound })}
        >
          {settings.sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </Pill>
        <Pill
          title={settings.liveStats ? "Live stats shown" : "Live stats hidden"}
          active={settings.liveStats}
          onClick={() => onSettingsChange({ liveStats: !settings.liveStats })}
        >
          {settings.liveStats ? <Eye size={15} /> : <EyeOff size={15} />}
        </Pill>
      </div>
    </div>
  );
}
