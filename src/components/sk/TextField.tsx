import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
}

export default function TextField({ id, label, ...props }: Props) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      <input
        id={id}
        className="min-h-sk-size-field w-full rounded-sk-field bg-sk-cap px-[18px] pb-[5px] text-(length:--sk-text-field) text-sk-ink shadow-sk-cap placeholder:text-sk-ink-muted"
        {...props}
      />
    </div>
  );
}
