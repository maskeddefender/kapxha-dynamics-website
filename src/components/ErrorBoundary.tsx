import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; resetKey?: string };
type State = { failed: boolean };

/** Last-resort fallback so a render error never leaves a blank page. Resets on navigation. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Render error:", error, info.componentStack);
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main" className="flex min-h-[100svh] items-center py-32">
        <div className="shell">
          <p className="eyebrow eyebrow-accent mb-8">Something went wrong</p>
          <h1 className="display-lg max-w-[14ch]">We hit turbulence.</h1>
          <p className="lead mt-6">The page failed to load. Reloading usually fixes it.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-12 items-center bg-bone px-6 py-3.5 text-[0.95rem] font-medium text-ink transition-colors hover:bg-accent"
            >
              Reload page
            </button>
            <a
              href="/"
              className="inline-flex min-h-12 items-center border border-bone/35 px-6 py-3.5 text-[0.95rem] font-medium text-bone transition-colors hover:border-bone"
            >
              Go home
            </a>
          </div>
        </div>
      </main>
    );
  }
}
