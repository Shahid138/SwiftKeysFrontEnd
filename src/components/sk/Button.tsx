import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";
import { Link, type LinkProps } from "react-router-dom";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./styles";

interface Look {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  busy = false,
  disabled,
  children,
  ...props
}: Look &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** Waiting for an answer: shows a spinner and can't be pressed again. */
    busy?: boolean;
  }) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && <LoaderCircle size={18} aria-hidden className="mr-2 shrink-0 animate-spin" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, className, ...props }: Look & LinkProps) {
  return <Link className={buttonClass(variant, size, className as string)} {...props} />;
}
