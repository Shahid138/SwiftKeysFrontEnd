import { Loading, Skeleton } from "@/components/sk/Skeleton";

/** The top of the Statistics page, while its code is downloading. */
const StatisticsSkeleton = () => (
  <Loading label="Loading statistics…" className="flex flex-col gap-10 pt-sk-md">
    <div className="flex flex-wrap items-center justify-between gap-6">
      <Skeleton className="h-[52px] w-64" />
      <Skeleton className="h-11 w-[min(480px,100%)]" />
    </div>
    <div className="flex flex-wrap items-end justify-between gap-6">
      <Skeleton className="h-24 w-72" />
      <Skeleton className="h-14 w-[min(420px,100%)]" />
    </div>
    <Skeleton className="h-[280px]" />
    <Skeleton className="h-[300px] rounded-sk-case" />
  </Loading>
);

export default StatisticsSkeleton;
