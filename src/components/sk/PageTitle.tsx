import type { ReactNode } from "react";

/** Page heading with an optional line under it. */
export default function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div>
      <h1 className="text-sk-title font-semibold max-sk:text-[44px]">{title}</h1>
      {children && (
        <p className="mt-2.5 max-w-[560px] text-sk-lead text-sk-ink-muted">{children}</p>
      )}
    </div>
  );
}
