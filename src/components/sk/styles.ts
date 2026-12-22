import clsx from "clsx";

export type ButtonVariant = "plain" | "accent" | "danger";
export type ButtonSize = "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  plain: "bg-sk-cap font-medium text-sk-ink shadow-sk-cap",
  accent: "bg-sk-accent font-semibold text-sk-on-accent shadow-sk-cap-accent",
  danger: "bg-sk-danger font-semibold text-sk-on-danger shadow-sk-cap-danger",
};

const SIZES: Record<ButtonSize, string> = {
  md: "min-h-sk-size-button px-5 text-sk-ui",
  lg: "min-h-sk-size-button-lg px-7 text-sk-lead",
};

/** The cap look, for buttons and for links that act like them. */
export const buttonClass = (
  variant: ButtonVariant = "plain",
  size: ButtonSize = "md",
  className?: string
) =>
  clsx(
    "inline-flex items-center justify-center rounded-sk-cap pb-[5px] text-center",
    "transition-transform duration-(--sk-duration-press) ease-sk-out",
    "enabled:active:translate-y-[3px] [a&]:active:translate-y-[3px] disabled:opacity-55",
    VARIANTS[variant],
    SIZES[size],
    className
  );

/** Square 44px cap used in the header. */
export const iconButtonClass =
  "grid size-sk-size-option place-items-center rounded-sk-cap bg-sk-cap pb-[5px] text-sk-lead font-medium shadow-sk-cap transition-transform duration-(--sk-duration-press) ease-sk-out active:translate-y-[3px]";

/** Dark keyboard-like panel behind races and rooms. */
export const panelClass = "on-panel rounded-sk-case bg-sk-panel text-sk-panel-ink";
