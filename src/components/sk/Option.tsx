import type { ReactNode } from "react";
import clsx from "clsx";

type Surface = "page" | "panel" | "keyboard";

const REST: Record<Surface, string> = {
  page: "bg-sk-cap text-sk-ink shadow-sk-option",
  panel: "bg-sk-panel-control text-sk-panel-ink shadow-sk-option-panel",
  keyboard: "bg-sk-key-mod text-sk-key-mod-ink shadow-sk-option-panel",
};

const SELECTED: Record<Surface, string> = {
  page: "translate-y-[3px] bg-sk-accent text-sk-on-accent",
  panel: "translate-y-[3px] bg-sk-accent text-sk-on-accent",
  keyboard: "translate-y-[3px] bg-sk-key-hit text-sk-key-hit-ink",
};

const base =
  "min-h-sk-size-option rounded-sk-key pb-1 text-sk-caption font-medium transition-[transform,box-shadow,background-color] duration-(--sk-duration-press) ease-sk-out enabled:active:translate-y-[3px] disabled:opacity-55";

interface OptionProps {
  children: ReactNode;
  /** Leave out for a plain action that is never held in. */
  selected?: boolean;
  onClick: () => void;
  surface?: Surface;
  disabled?: boolean;
}

/** A small cap that stays held in while selected. */
export function Option({ children, selected, onClick, surface = "page", disabled }: OptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        base,
        surface === "keyboard" ? "flex-auto px-2" : "px-3.5",
        selected ? SELECTED[surface] : REST[surface]
      )}
    >
      {children}
    </button>
  );
}

interface OptionGroupProps<T> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  surface?: Surface;
  disabled?: boolean;
}

/** A labelled row of options where one is selected. */
export function OptionGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  surface,
  disabled,
}: OptionGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-sk-key-gap">
      {options.map((o) => (
        <Option
          key={o.value}
          selected={o.value === value}
          onClick={() => onChange(o.value)}
          surface={surface}
          disabled={disabled}
        >
          {o.label}
        </Option>
      ))}
    </div>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  labelledBy: string;
}

export function Switch({ checked, onChange, labelledBy }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!checked)}
      className={clsx(base, "min-w-[74px] shrink-0 px-3.5", checked ? SELECTED.page : REST.page)}
    >
      {checked ? "On" : "Off"}
    </button>
  );
}
