import { lazy, Suspense, useEffect, useState } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalyzePage, type ExampleDef } from "@/pages/AnalyzePage";
import { VisualizerPage, type Approach } from "@/pages/VisualizerPage";
import { useHistory } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { getStoredTheme, applyTheme } from "./lib/theme";
import { CommandPalette } from "./components/CommandPalette";

// Lazy: CodeMirror + the Pyodide worker stay out of the main bundle.
const CompilerPage = lazy(() =>
  import("./pages/CompilerPage").then((m) => ({ default: m.CompilerPage })),
);
// Lazy: recharts stays out of the main bundle until the lab opens.
const LabPage = lazy(() =>
  import("./pages/LabPage").then((m) => ({ default: m.LabPage })),
);
// Lazy: the 402-question sheet data + Java/C++ solutions stay out of the
// main bundle until the Learn section opens.
const LearnPage = lazy(() =>
  import("./pages/LearnPage").then((m) => ({ default: m.LearnPage })),
);
const SolutionPage = lazy(() =>
  import("./pages/SolutionPage").then((m) => ({ default: m.SolutionPage })),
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
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() =>
    document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark",
  );

  // Keep the toast theme in sync, and follow prefers-color-scheme while the
  // stored choice is "system".
  useEffect(() => {
    const update = () => {
      setResolvedTheme(
        document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark",
      );
    };
    window.addEventListener("dsa-trace-theme", update);
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const mqUpdate = () => {
      if (getStoredTheme() === "system") applyTheme("system");
    };
    mq.addEventListener("change", mqUpdate);
    return () => {
      window.removeEventListener("dsa-trace-theme", update);
      mq.removeEventListener("change", mqUpdate);
    };
  }, []);
  const { history, addToHistory, removeFromHistory, updateEntryApproaches } = useHistory();
  const stats = computeStats(history);

  const [currentEntryId, setCurrentEntryId] = useState<string | null>(null);
  const [currentProblemText, setCurrentProblemText] = useState<string | undefined>(undefined);
  const [currentApproaches, setCurrentApproaches] = useState<
    Partial<Record<"brute" | "optimal", AnalysisResult>> | undefined
  >(undefined);
  const [activeApproach, setActiveApproach] = useState<Approach>("optimal");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [exampleSeed, setExampleSeed] = useState<{ text: string; ts: number } | null>(null);
  const [, navigate] = useLocation();

  function loadExample(example: ExampleDef) {
    setExampleSeed({ text: example.text, ts: Date.now() });
    navigate("/");
  }

  // Global Ctrl/Cmd+K (and the header's ⌘K button) toggles the palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    const onTrigger = () => setPaletteOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("dsa-trace:palette", onTrigger);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("dsa-trace:palette", onTrigger);
    };
  }, []);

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
                seedText={exampleSeed}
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
            path="/learn"
            component={() => (
              <Suspense
                fallback={
                  <div
                    className="min-h-screen flex items-center justify-center font-mono text-xs"
                    style={{ background: "var(--ink)", color: "var(--dim)" }}
                  >
                    loading sheet…
                  </div>
                }
              >
                <LearnPage />
              </Suspense>
            )}
          />
          <Route
            path="/learn/:id"
            component={() => (
              <Suspense
                fallback={
                  <div
                    className="min-h-screen flex items-center justify-center font-mono text-xs"
                    style={{ background: "var(--ink)", color: "var(--dim)" }}
                  >
                    loading solution…
                  </div>
                }
              >
                <SolutionPage onLoadExample={loadExample} />
              </Suspense>
            )}
          />
          <Route
            path="/lab"
            component={() => (
              <Suspense
                fallback={
                  <div
                    className="min-h-screen flex items-center justify-center font-mono text-xs"
                    style={{ background: "var(--ink)", color: "var(--dim)" }}
                  >
                    loading complexity lab…
                  </div>
                }
              >
                <LabPage />
              </Suspense>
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

        {/* Command palette (Ctrl/Cmd+K, or the ⌘K button in the header). */}
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onNavigate={(path) => {
            setPaletteOpen(false);
            navigate(path);
          }}
          onLoadExample={(example) => {
            setPaletteOpen(false);
            loadExample(example);
          }}
        />
        <Toaster
          theme={resolvedTheme}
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
