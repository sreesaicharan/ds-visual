import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/** Friendly fullscreen fallback for render errors anywhere in the app. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error): void {
    console.error("Unhandled render error:", error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center"
        style={{ background: "var(--ink)" }}
      >
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--bad)" }}>
          something broke
        </p>
        <p className="text-sm max-w-md" style={{ color: "var(--fg)" }}>
          The page hit an unexpected error. Your saved sessions and notes are unaffected.
        </p>
        <p className="font-mono text-xs max-w-md break-words" style={{ color: "var(--dim)" }}>
          {this.state.error.message}
        </p>
        <div className="flex items-center gap-3 mt-1">
          <a
            href="/"
            className="font-mono text-xs px-4 py-2 font-bold rounded-lg"
            style={{ background: "var(--acid)", color: "var(--ink)" }}
          >
            ← back to home
          </a>
          <button
            onClick={() => window.location.reload()}
            className="font-mono text-xs px-4 py-2 border rounded-lg"
            style={{ borderColor: "var(--line-strong)", color: "var(--fg)" }}
          >
            reload
          </button>
        </div>
      </div>
    );
  }
}
