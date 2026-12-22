import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/sk/Button";
import Keyboard, { type KeyTone } from "@/features/keyboard/Keyboard";
import KeyboardPicker from "@/features/keyboard/KeyboardPicker";
import { keyFor } from "@/features/keyboard/layout";
import { usePressedKey } from "@/features/keyboard/usePressedKey";
import ConfigBar from "@/features/typing/components/ConfigBar";
import CustomTextModal from "@/features/typing/components/CustomTextModal";
import ResultsView from "@/features/typing/components/ResultsView";
import StatusLine from "@/features/typing/components/StatusLine";
import TypingInput from "@/features/typing/components/TypingInput";
import WordsDisplay from "@/features/typing/components/WordsDisplay";
import { engineReducer, initialEngine, type EngineState } from "@/features/typing/engine";
import { finalStats, liveStats } from "@/features/typing/stats";
import {
  addToHistory,
  configKey,
  configLabel,
  historyStore,
  loadConfig,
  loadCustomText,
  personalBest,
  saveConfig,
  saveCustomText,
  settingsStore,
  updateSettings,
} from "@/features/typing/storage";
import { generateTest, generateWordList } from "@/features/typing/textGen";
import type { TestConfig } from "@/features/typing/types";
import { useTypingInput } from "@/features/typing/useTypingInput";
import { useLocalStore } from "@/lib/useLocalStore";

/** Stable id for a run, so the saved result can be found again during render. */
const runId = (startedAt: number) => `run-${Math.round(performance.timeOrigin + startedAt)}`;

/** The key to press next. */
function nextKey(s: EngineState): string {
  const target = s.words[s.typed.length] ?? "";
  return s.input.length >= target.length ? " " : keyFor(target[s.input.length]);
}

const TypingTest = () => {
  const [config, setConfig] = useState<TestConfig>(loadConfig);
  const [customText, setCustomText] = useState<string>(loadCustomText);
  const settings = useLocalStore(settingsStore);
  const history = useLocalStore(historyStore);
  const [editingText, setEditingText] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const { pressed, press, release } = usePressedKey();

  const [state, dispatch] = useReducer(engineReducer, undefined, () => {
    const t = generateTest(config, customText);
    return initialEngine(t.words, t.source, config.mode === "time" ? config.time : null);
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });

  const { focused, inputProps } = useTypingInput({
    state,
    dispatch,
    sound: settings.sound,
    onPress: press,
  });

  const focusInput = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);
  useEffect(focusInput, [focusInput]);

  const startTest = useCallback(
    (cfg: TestConfig, text: string, repeat = false) => {
      const s = stateRef.current;
      const next = repeat ? s : generateTest(cfg, text, s.words.join(" "));
      dispatch({
        type: "reset",
        words: next.words,
        source: next.source,
        timeLimit: cfg.mode === "time" ? cfg.time : null,
      });
      release();
      requestAnimationFrame(focusInput);
    },
    [focusInput, release]
  );

  const newTest = useCallback(
    (repeat = false) => startTest(config, customText, repeat),
    [startTest, config, customText]
  );

  useEffect(() => saveConfig(config), [config]);

  // Timer.
  useEffect(() => {
    if (state.status !== "running") return;
    const id = window.setInterval(() => dispatch({ type: "tick", now: performance.now() }), 100);
    return () => window.clearInterval(id);
  }, [state.status]);

  // Time mode: keep a buffer of words ahead of the caret.
  useEffect(() => {
    if (config.mode !== "time" || state.status === "finished") return;
    if (state.words.length - state.typed.length < 40) {
      dispatch({
        type: "append",
        words: generateWordList(
          60,
          { punctuation: config.punctuation, numbers: config.numbers },
          state.words[state.words.length - 1]
        ),
      });
    }
  }, [config, state.status, state.typed.length, state.words]);

  const stats = useMemo(() => (state.status === "finished" ? finalStats(state) : null), [state]);
  const currentRunId = state.startedAt !== null ? runId(state.startedAt) : null;

  // Save the finished test to the history store (an external system).
  useEffect(() => {
    if (!stats || !currentRunId) return;
    if (stats.duration < 1 || stats.raw === 0) return; // ignore accidental tests
    addToHistory({
      id: currentRunId,
      date: Date.now(),
      configKey: configKey(config),
      label: configLabel(config),
      wpm: stats.wpm,
      raw: stats.raw,
      accuracy: stats.accuracy,
      consistency: stats.consistency,
      duration: stats.duration,
      chars: stats.chars,
      keys: stats.keys,
    });
  }, [stats, currentRunId, config]);

  // Compare this run with earlier runs of the same test.
  const verdict = useMemo(() => {
    const result = history.find((r) => r.id === currentRunId);
    if (!result) return "Too short to save";
    const earlier = history.filter((r) => r.id !== result.id && r.date <= result.date);
    const best = personalBest(earlier, result.configKey);
    if (!best) return `First result for ${result.label}`;
    const previous = Math.round(best.wpm);
    return result.wpm > best.wpm ? `New best, up from ${previous}` : `Your best is ${previous}`;
  }, [history, currentRunId]);

  // Page shortcuts. Dialogs keep their own keys to themselves.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (editingText) return;
      setCapsLock(e.getModifierState?.("CapsLock") ?? false);

      const { status } = stateRef.current;
      const target = e.target instanceof HTMLElement ? e.target : null;
      const inTypingInput = target !== null && target === inputRef.current;

      if (e.key === "Escape") {
        e.preventDefault();
        if (pickerOpen) setPickerOpen(false);
        else newTest();
        return;
      }
      // Before and after a test Tab moves focus as usual, so nothing is out of reach.
      if (e.key === "Tab" && !e.shiftKey && inTypingInput && status === "running") {
        e.preventDefault();
        newTest();
        return;
      }
      const onControl = target?.closest("a, button") != null;
      if (e.key === "Enter" && status === "finished" && !onControl) {
        e.preventDefault();
        newTest();
        return;
      }
      const isText = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
      const activatesControl = onControl && e.key === " ";
      if (isText && !inTypingInput && !activatesControl && status !== "finished") focusInput();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newTest, focusInput, editingText, pickerOpen]);

  const updateConfig = (patch: Partial<TestConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    startTest(next, customText);
  };

  const live = liveStats(state);
  const timed = state.timeLimit !== null;
  const count = timed
    ? `${Math.max(0, Math.ceil(state.timeLimit! - live.elapsed))}`
    : `${state.typed.length}/${state.words.length}`;

  const hint = !focused
    ? "Paused. Click the text to keep typing."
    : state.status === "idle"
      ? "Start typing when you are ready."
      : "Tab or Esc for a new test.";

  const missed = stats
    ? Object.entries(stats.keys)
        .filter(([, c]) => c.misses > 0)
        .map(([key, c]): [string, number] => [key, c.misses])
        .sort((a, b) => b[1] - a[1])
    : [];

  const tones: Partial<Record<string, KeyTone>> = stats
    ? Object.fromEntries(missed.map(([key]) => [key, "bad"]))
    : { [nextKey(state)]: "next" };
  if (capsLock) tones.caps = "hit";

  return (
    <div className="relative flex flex-1 flex-col justify-between gap-sk-md">
      <TypingInput inputRef={inputRef} {...inputProps} />

      {capsLock && (
        <p
          role="status"
          className="absolute top-0 left-1/2 z-10 -translate-x-1/2 rounded-sk-key bg-sk-panel px-4 py-2 text-sk-ui text-sk-accent"
        >
          Caps Lock is on
        </p>
      )}

      <div className="flex flex-1 flex-col justify-center py-sk-sm">
        {stats ? (
          <ResultsView
            stats={stats}
            source={state.source}
            verdict={verdict}
            missed={missed}
            onNext={() => newTest()}
            onRepeat={() => newTest(true)}
          />
        ) : (
          <>
            <StatusLine
              count={count}
              countLabel={timed ? "seconds left" : "words"}
              live={settings.liveStats ? live : null}
              hint={hint}
            />
            <WordsDisplay
              words={state.words}
              typed={state.typed}
              input={state.input}
              status={state.status}
              smoothCaret={settings.smoothCaret}
            />
          </>
        )}
      </div>

      <Keyboard
        hideable
        tones={tones}
        counts={stats ? Object.fromEntries(missed) : undefined}
        pressed={pressed}
        wave={stats !== null}
      >
        {pickerOpen && (
          <div
            role="dialog"
            aria-label="Keyboard"
            className="absolute inset-x-0 bottom-[calc(100%+12px)] z-20 animate-sk-rise rounded-sk-dialog bg-sk-dialog px-[22px] pt-5 pb-6 text-sk-ink shadow-sk-popover"
          >
            <div className="mb-1.5 flex items-center justify-between gap-4">
              <h2 className="text-[22px] font-semibold">Keyboard</h2>
              <Button
                onClick={() => {
                  setPickerOpen(false);
                  focusInput();
                }}
              >
                Done
              </Button>
            </div>
            <KeyboardPicker />
          </div>
        )}
        <ConfigBar
          config={config}
          settings={settings}
          pickerOpen={pickerOpen}
          onChange={updateConfig}
          onSettingsChange={updateSettings}
          onEditCustom={() => setEditingText(true)}
          onNewTest={() => newTest()}
          onTogglePicker={() => setPickerOpen((open) => !open)}
        />
      </Keyboard>

      {editingText && (
        <CustomTextModal
          initial={customText}
          onClose={() => {
            setEditingText(false);
            requestAnimationFrame(focusInput);
          }}
          onSave={(text) => {
            const next = { ...config, mode: "custom" as const };
            saveCustomText(text);
            setCustomText(text);
            setConfig(next);
            setEditingText(false);
            startTest(next, text);
          }}
        />
      )}
    </div>
  );
};

export default TypingTest;
