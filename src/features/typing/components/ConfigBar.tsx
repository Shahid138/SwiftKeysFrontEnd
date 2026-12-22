import { Option } from "@/components/sk/Option";
import type { QuoteLength, Settings, TestConfig, TestMode } from "../types";

const MODES: TestMode[] = ["time", "words", "quote", "custom"];
const TIMES = [15, 30, 60, 120];
const WORD_COUNTS = [10, 25, 50, 100];
const QUOTE_LENGTHS: QuoteLength[] = ["short", "medium", "long"];

interface Props {
  config: TestConfig;
  settings: Settings;
  pickerOpen: boolean;
  onChange: (patch: Partial<TestConfig>) => void;
  onSettingsChange: (patch: Partial<Settings>) => void;
  onEditCustom: () => void;
  onNewTest: () => void;
  onTogglePicker: () => void;
}

/** Test settings, shown as the top row of the keyboard. */
export default function ConfigBar({
  config,
  settings,
  pickerOpen,
  onChange,
  onSettingsChange,
  onEditCustom,
  onNewTest,
  onTogglePicker,
}: Props) {
  const { mode } = config;

  const option = (label: string | number, selected: boolean | undefined, onClick: () => void) => (
    <Option key={label} surface="keyboard" selected={selected} onClick={onClick}>
      {label}
    </Option>
  );

  return (
    <div
      role="group"
      aria-label="Test settings"
      className="mb-[9px] flex flex-wrap gap-sk-key-gap keys-off:mb-[3px]"
    >
      <button
        type="button"
        onClick={onNewTest}
        className="min-h-sk-size-option flex-auto rounded-sk-key bg-sk-key px-2 pb-1 text-sk-caption font-medium text-sk-key-ink shadow-sk-key transition-transform duration-(--sk-duration-press) ease-sk-out active:translate-y-[3px]"
      >
        esc: new test
      </button>

      {MODES.map((m) =>
        option(m, mode === m, m === "custom" ? onEditCustom : () => onChange({ mode: m }))
      )}

      {mode === "time" &&
        TIMES.map((t) => option(t, config.time === t, () => onChange({ time: t })))}
      {mode === "words" &&
        WORD_COUNTS.map((c) => option(c, config.wordCount === c, () => onChange({ wordCount: c })))}
      {mode === "quote" &&
        QUOTE_LENGTHS.map((l) =>
          option(l, config.quoteLength === l, () => onChange({ quoteLength: l }))
        )}
      {mode === "custom" && option("edit text", undefined, onEditCustom)}

      {(mode === "time" || mode === "words") && (
        <>
          {option("punctuation", config.punctuation, () =>
            onChange({ punctuation: !config.punctuation })
          )}
          {option("numbers", config.numbers, () => onChange({ numbers: !config.numbers }))}
        </>
      )}

      {option("key sound", settings.sound, () => onSettingsChange({ sound: !settings.sound }))}
      {option("live stats", settings.liveStats, () =>
        onSettingsChange({ liveStats: !settings.liveStats })
      )}
      {option("keyboard", pickerOpen, onTogglePicker)}
    </div>
  );
}
