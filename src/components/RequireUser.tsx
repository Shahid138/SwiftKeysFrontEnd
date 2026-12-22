import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { PageSkeleton } from "@/components/sk/Skeleton";
import { useAppSelector } from "@/store/hooks";
import { selectUser, selectUserLoading } from "@/store/slice/userSlice";

/** Sends signed-out people to sign in, then back to where they were going. */
export default function RequireUser({ children }: { children: ReactNode }) {
  const user = useAppSelector(selectUser);
  const loading = useAppSelector(selectUserLoading);
  const { pathname } = useLocation();

  if (loading) return <PageSkeleton />;
  if (!user) return <Navigate to="/signin" state={{ from: pathname }} replace />;
  return children;
}
