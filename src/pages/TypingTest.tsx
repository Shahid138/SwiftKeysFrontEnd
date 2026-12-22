import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import ConfigBar from "@/features/typing/components/ConfigBar";
import WordsDisplay from "@/features/typing/components/WordsDisplay";
import ResultsView from "@/features/typing/components/ResultsView";
import CustomTextModal from "@/features/typing/components/CustomTextModal";
import { engineReducer, initialEngine } from "@/features/typing/engine";
import { generateTest, generateWordList } from "@/features/typing/textGen";
import { finalStats, liveStats } from "@/features/typing/stats";
import { playClick } from "@/features/typing/sound";
import {
  addToHistory,
  clearHistory,
  configKey,
  configLabel,
  loadConfig,
  loadCustomText,
  getHistory,
  loadSettings,
  personalBest,
  saveConfig,
  saveCustomText,
  saveSettings,
  subscribeHistory,
} from "@/features/typing/storage";
import type { Settings, TestConfig } from "@/features/typing/types";

const now = () => performance.now();

const Kbd = ({ children }: { children: string }) => (
  <kbd className="rounded bg-neutral-800 px-1.5 py-0.5 text-xs text-neutral-300">{children}</kbd>
);

/** Stable id for a run, so the saved result can be found again during render. */
const runId = (startedAt: number) => `run-${Math.round(performance.timeOrigin + startedAt)}`;

const TypingTest = () => {
  const [config, setConfig] = useState<TestConfig>(loadConfig);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [customText, setCustomText] = useState<string>(loadCustomText);
  const history = useSyncExternalStore(subscribeHistory, getHistory);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [focused, setFocused] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const [state, dispatch] = useReducer(engineReducer, undefined, () => {
    const t = generateTest(config, customText);
    return initialEngine(t.words, t.source, config.mode === "time" ? config.time : null);
  });

  const inputRef = useRef<HTMLInputElement>(null);
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  });

  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  const startTest = useCallback(
    (cfg: TestConfig, text: string, repeat = false) => {
      const s = stateRef.current;
      if (repeat) {
        dispatch({ type: "reset", words: s.words, source: s.source, timeLimit: s.timeLimit });
      } else {
        const t = generateTest(cfg, text, s.words.join(" "));
        dispatch({
          type: "reset",
          words: t.words,
          source: t.source,
          timeLimit: cfg.mode === "time" ? cfg.time : null,
        });
      }
      requestAnimationFrame(focusInput);
    },
    [focusInput]
  );

  const newTest = useCallback(
    (repeat = false) => startTest(config, customText, repeat),
    [startTest, config, customText]
  );

  useEffect(() => saveConfig(config), [config]);
  useEffect(() => saveSettings(settings), [settings]);

  // Timer.
  useEffect(() => {
    if (state.status !== "running") return;
    const id = window.setInterval(() => dispatch({ type: "tick", now: now() }), 100);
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
    });
  }, [stats, currentRunId, config]);

  // Personal best, derived from history: compare this run with earlier runs of the same config.
  const pbInfo = useMemo(() => {
    const result = history.find((r) => r.id === currentRunId);
    if (!result) return { isPb: false, previous: undefined };
    const previous = personalBest(
      history.filter((r) => r.id !== result.id && r.date <= result.date),
      result.configKey
    );
    return { isPb: !previous || result.wpm > previous.wpm, previous: previous?.wpm };
  }, [history, currentRunId]);

  // Global shortcuts.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCustomModal) return;
      setCapsLock(e.getModifierState?.("CapsLock") ?? false);

      if (e.key === "Tab" || e.key === "Escape") {
        e.preventDefault();
        newTest();
        return;
      }
      const s = stateRef.current;
      if (s.status === "finished" && e.key === "Enter") {
        e.preventDefault();
        newTest();
        return;
      }
      const target = e.target as HTMLElement | null;
      const typingElsewhere =
        target && target !== inputRef.current && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (
        !typingElsewhere &&
        s.status !== "finished" &&
        document.activeElement !== inputRef.current &&
        e.key.length === 1 &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        focusInput();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [newTest, focusInput, showCustomModal]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (settings.sound && value.length > state.input.length) {
      const ch = value[value.length - 1];
      const target = state.words[state.typed.length] ?? "";
      playClick(ch === " " ? state.input !== target : ch !== target[value.length - 1]);
    }
    dispatch({ type: "input", value, now: now() });
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && state.input === "") {
      e.preventDefault();
      dispatch({ type: "backspaceWord", clear: e.ctrlKey || e.altKey || e.metaKey });
    }
  };

  const updateConfig = (patch: Partial<TestConfig>) => {
    const next = { ...config, ...patch };
    setConfig(next);
    startTest(next, customText);
  };
  const updateSettings = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }));

  const live = liveStats(state);
  const running = state.status === "running";
  const finished = state.status === "finished";
  const currentPb = personalBest(history, configKey(config));

  const progress =
    config.mode === "time"
      ? `${Math.max(0, Math.ceil(config.time - live.elapsed))}`
      : `${state.typed.length}/${state.words.length}`;

  return (
    <div className="mx-auto flex min-h-[80dvh] w-full max-w-5xl flex-col px-2 pt-8">
      {/* Config fades out while typing to keep focus on the text. */}
      <div
        className={`transition-opacity duration-300 ${running ? "pointer-events-none opacity-0" : "opacity-100"}`}
        aria-hidden={running}
      >
        <ConfigBar
          config={config}
          settings={settings}
          onChange={updateConfig}
          onSettingsChange={updateSettings}
          onEditCustom={() => setShowCustomModal(true)}
        />
      </div>

      <div className={`flex flex-1 flex-col ${finished ? "pt-10" : "justify-center pb-24"}`}>
        {finished && stats ? (
          <ResultsView
            stats={stats}
            label={configLabel(config)}
            source={state.source}
            isPb={pbInfo.isPb}
            previousBest={pbInfo.previous}
            history={history}
            onNext={() => newTest()}
            onRepeat={() => newTest(true)}
            onClearHistory={() => {
              if (window.confirm("Clear all saved test results?")) {
                clearHistory();
              }
            }}
          />
        ) : (
          <>
            <div className="mb-3 flex h-9 items-end justify-between">
              <div
                className={`flex items-baseline gap-6 text-2xl text-[rgb(59,207,161)] transition-opacity duration-200 ${
                  running ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="tabular-nums">{progress}</span>
                {settings.liveStats && (
                  <>
                    <span className="text-lg tabular-nums text-neutral-500">{live.wpm} wpm</span>
                    <span className="text-lg tabular-nums text-neutral-500">{live.accuracy}%</span>
                  </>
                )}
              </div>
              {capsLock && (
                <div className="flex items-center gap-1.5 rounded-md bg-amber-400/10 px-3 py-1 text-sm text-amber-400">
                  <TriangleAlert size={14} /> Caps Lock is on
                </div>
              )}
            </div>

            <WordsDisplay
              words={state.words}
              typed={state.typed}
              input={state.input}
              status={state.status}
              focused={focused}
              smoothCaret={settings.smoothCaret}
              onFocusRequest={focusInput}
            />

            <input
              ref={inputRef}
              value={state.input}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onPaste={(e) => e.preventDefault()}
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className="pointer-events-none absolute h-0 w-0 opacity-0"
              aria-label="Typing input"
            />

            <div className="mt-8 flex justify-center">
              <button
                onClick={() => newTest()}
                className="rounded-lg p-3 text-neutral-500 transition hover:bg-neutral-900 hover:text-neutral-100"
                aria-label="Restart test"
                title="Restart test"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pb-6 text-xs text-neutral-500">
        <span>
          <Kbd>tab</Kbd> / <Kbd>esc</Kbd> new test
        </span>
        {finished && (
          <span>
            <Kbd>enter</Kbd> next test
          </span>
        )}
        {currentPb && (
          <span>
            best for {configLabel(config)}:{" "}
            <span className="text-neutral-300">{Math.round(currentPb.wpm)} wpm</span>
          </span>
        )}
      </div>

      {showCustomModal && (
        <CustomTextModal
          initial={customText}
          onClose={() => {
            setShowCustomModal(false);
            requestAnimationFrame(focusInput);
          }}
          onSave={(text) => {
            const next = { ...config, mode: "custom" as const };
            saveCustomText(text);
            setCustomText(text);
            setConfig(next);
            setShowCustomModal(false);
            startTest(next, text);
          }}
        />
      )}
    </div>
  );
};

export default TypingTest;
