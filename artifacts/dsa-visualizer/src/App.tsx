import { lazy, Suspense, useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalyzePage } from "@/pages/AnalyzePage";
import { VisualizerPage, type Approach } from "@/pages/VisualizerPage";
import { useHistory } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Lazy: CodeMirror + the Pyodide worker stay out of the main bundle.
const CompilerPage = lazy(() =>
  import("./pages/CompilerPage").then((m) => ({ default: m.CompilerPage })),
);

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center dot-grid" style={{ background: "var(--ink)", color: "var(--dim)" }}>
      <div className="text-center">
        <p className="font-mono text-sm">404 — page not found</p>
        <a href="/" className="font-mono text-xs mt-2 inline-block" style={{ color: "var(--acid)" }}>
          ← back to analyze
        </a>
      </div>
    </div>
  );
}

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { history, addToHistory, removeFromHistory, updateEntryApproaches } = useHistory();
  const stats = computeStats(history);

  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);
  const [currentProblemText, setCurrentProblemText] = useState<string | undefined>(undefined);
  const [currentApproaches, setCurrentApproaches] = useState<
    Partial<Record<"brute" | "optimal", AnalysisResult>> | undefined
  >(undefined);
  const [activeApproach, setActiveApproach] = useState<Approach>("optimal");

  function handleResult(
    next: AnalysisResult,
    meta?: {
      entryId?: string;
      problemText?: string;
      approaches?: Partial<Record<"brute" | "optimal", AnalysisResult>>;
    },
  ) {
    setResult(next);
    setCurrentEntryId(meta?.entryId ?? null);
    setCurrentProblemText(meta?.problemText);
    setCurrentApproaches(meta?.approaches);
    setActiveApproach(next.approach ?? "optimal");
  }

  return (
    // Shared motion config: respect the OS reduced-motion preference app-wide.
    <MotionConfig reducedMotion="user">
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <ErrorBoundary>
          <Switch>
          <Route
            path="/"
            component={() => (
              <AnalyzePage
                onResult={handleResult}
                history={history}
                addToHistory={addToHistory}
                removeFromHistory={removeFromHistory}
              />
            )}
          />
          <Route
            path="/visualize"
            component={() => (
              <VisualizerPage
                result={result}
                stats={stats}
                initialApproaches={currentApproaches}
                activeApproach={activeApproach}
                onActiveApproachChange={setActiveApproach}
                problemText={currentProblemText}
                onApproachGenerated={(approaches) => {
                  setCurrentApproaches(approaches);
                  if (currentEntryId) updateEntryApproaches(currentEntryId, approaches);
                }}
              />
            )}
          />
          <Route
            path="/compiler"
            component={() => (
              <Suspense
                fallback={
                  <div
                    className="min-h-screen flex items-center justify-center font-mono text-xs"
                    style={{ background: "var(--ink)", color: "var(--dim)" }}
                  >
                    loading compiler…
                  </div>
                }
              >
                <CompilerPage />
              </Suspense>
            )}
          />
          <Route component={NotFound} />
          </Switch>
        </ErrorBoundary>

        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--surface)",
              border: "1px solid var(--line-strong)",
              borderRadius: 10,
              color: "var(--fg)",
              fontFamily: "var(--app-font-mono)",
              fontSize: 12,
            },
          }}
        />
      </WouterRouter>
    </MotionConfig>
  );
}

export default App;
