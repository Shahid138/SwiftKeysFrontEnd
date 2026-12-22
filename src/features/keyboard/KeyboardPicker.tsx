import clsx from "clsx";
import { skin as skinTokens } from "../../../design/tokens.json";
import { Switch } from "@/components/sk/Option";
import { appearanceStore, SKINS, updateAppearance, type SkinId } from "@/features/appearance";
import { useLocalStore } from "@/lib/useLocalStore";

/** Preview keys: six letters, then a row with modifiers and one pressed key. */
function previewKeys(id: SkinId) {
  const s = skinTokens[id];
  const letters =
    id === "fingers"
      ? [1, 2, 3, 4, 4, 3].map((n) => skinTokens.fingers[`finger-${n}` as "finger-1"].$value)
      : Array<string>(6).fill(s.key.$value);
  const pressed = id === "fingers" ? s["key-next"].$value : s["key-hit"].$value;
  return [
    ...letters.map((color) => ({ color, span: 2 })),
    { color: s["key-mod"].$value, span: 3 },
    { color: s.key.$value, span: 2 },
    { color: pressed, span: 2 },
    { color: s.key.$value, span: 2 },
    { color: s["key-mod"].$value, span: 3 },
  ];
}

/** Keyboard on/off switch and skins. */
export default function KeyboardPicker() {
  const { skin, keys } = useLocalStore(appearanceStore);

  return (
    <div className="text-sk-ui">
      <div className="mb-4 flex items-center justify-between gap-6">
        <span>
          <span id="show-keyboard" className="block font-medium">
            Show keyboard
          </span>
          <span className="text-sk-ink-muted">On the typing page</span>
        </span>
        <Switch
          checked={keys}
          onChange={(on) => updateAppearance({ keys: on })}
          labelledBy="show-keyboard"
        />
      </div>

      <div
        role="group"
        aria-label="Keyboard skin"
        className="grid grid-cols-[repeat(auto-fill,minmax(min(105px,45%),1fr))] gap-3.5"
      >
        {SKINS.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={skin === id}
            onClick={() => updateAppearance({ skin: id })}
            className={clsx("rounded-sk-tile p-1.5", skin === id && "font-semibold shadow-sk-ring")}
          >
            <span
              aria-hidden="true"
              className="grid grid-cols-12 gap-[3px] rounded-sk-badge p-2"
              style={{ background: skinTokens[id].case.$value }}
            >
              {previewKeys(id).map((k, i) => (
                <span
                  key={i}
                  className="h-[17px] rounded-[3px] shadow-[inset_0_-3px_0_var(--sk-accent-edge)]"
                  style={{ background: k.color, gridColumn: `span ${k.span}` }}
                />
              ))}
            </span>
            <span className="block px-0.5 pt-2 pb-0.5">{name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
