import type { ReactNode } from "react";
import clsx from "clsx";

/** A shimmering block that holds the place of something still loading. Size it with `className`. */
export const Skeleton = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={clsx("block rounded-sk-key sk-shimmer", className)} />
);

/**
 * Wraps skeletons and tells screen readers what is loading. It waits a moment
 * before it shows, so quick loads don't flash.
 */
export const Loading = ({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) => (
  <div role="status" className={clsx("animate-sk-appear", className)}>
    <span className="sr-only">{label}</span>
    {children}
  </div>
);

/** For pages that wait to know who is signed in. */
export const PageSkeleton = () => (
  <Loading label="Loading…" className="flex flex-col gap-10 pt-sk-md">
    <div>
      <Skeleton className="h-[52px] w-[min(420px,80%)]" />
      <Skeleton className="mt-4 h-5 w-[min(340px,65%)]" />
    </div>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-6">
      <Skeleton className="h-[300px] rounded-sk-case" />
      <Skeleton className="h-[300px] rounded-sk-case" />
    </div>
  </Loading>
);
