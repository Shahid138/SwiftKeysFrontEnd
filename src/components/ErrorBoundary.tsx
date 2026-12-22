import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "./sk/Button";
import PageTitle from "./sk/PageTitle";
import { buttonClass } from "./sk/styles";

/**
 * Shows a message instead of a blank page when something below it breaks,
 * including a page that could not be downloaded. Uses a plain link home, so it
 * also works outside the router.
 */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("A page crashed:", error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex flex-1 flex-col items-start justify-center gap-6">
        <PageTitle title="Something went wrong">
          This page could not be shown. Your saved results are safe. Check your connection and
          reload.
        </PageTitle>
        <div className="flex flex-wrap gap-sk-sm">
          <Button variant="accent" onClick={() => window.location.reload()}>
            Reload page
          </Button>
          <a href="/" className={buttonClass()}>
            Go to the home page
          </a>
        </div>
      </div>
    );
  }
}
