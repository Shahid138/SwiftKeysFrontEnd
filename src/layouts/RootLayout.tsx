import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "../components/ErrorBoundary";
import Navbar from "../components/Navbar";

const RootLayout = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0); // may return a promise, so do not return it
  }, [pathname]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-[calc(var(--sk-size-page)+2*var(--sk-space-gutter))] flex-col gap-sk-md px-sk-gutter pt-sk-md pb-sk-lg max-sk:px-4">
      <Navbar />
      <main className="flex flex-1 flex-col">
        {/* The key clears an error when the person goes to another page. */}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
    </div>
  );
};

export default RootLayout;
