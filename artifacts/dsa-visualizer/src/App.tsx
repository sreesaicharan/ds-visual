import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalyzePage } from "@/pages/AnalyzePage";
import { VisualizerPage } from "@/pages/VisualizerPage";
import { useHistory } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0e17", color: "rgba(255,255,255,0.3)" }}>
      Page not found
    </div>
  );
}

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { history, addToHistory, removeFromHistory } = useHistory();
  const stats = computeStats(history);

  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route
          path="/"
          component={() => (
            <AnalyzePage
              onResult={setResult}
              history={history}
              addToHistory={addToHistory}
              removeFromHistory={removeFromHistory}
            />
          )}
        />
        <Route
          path="/visualize"
          component={() => <VisualizerPage result={result} stats={stats} />}
        />
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

export default App;
