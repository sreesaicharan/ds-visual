import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalyzePage } from "@/pages/AnalyzePage";
import { VisualizerPage } from "@/pages/VisualizerPage";

function NotFound() {
  return (
    <div className="min-h-screen bg-[#090f1a] flex items-center justify-center text-slate-400">
      Page not found
    </div>
  );
}

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Switch>
        <Route path="/" component={() => <AnalyzePage onResult={setResult} />} />
        <Route path="/visualize" component={() => <VisualizerPage result={result} />} />
        <Route component={NotFound} />
      </Switch>
    </WouterRouter>
  );
}

export default App;
