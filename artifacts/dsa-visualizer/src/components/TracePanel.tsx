import { useState } from "react";
import { AlertCircle, Loader2, Play } from "lucide-react";
import type { AnalysisResult } from "../lib/ai/types";
import { runTrace } from "../lib/traceEngine";
import { traceResultToAnalysis } from "../lib/traceResult";
import type { TraceLanguage } from "../lib/traceTypes";

const SAMPLES: Record<TraceLanguage, { code: string; args: string; fn: string }> = {
  python: {
    fn: "twoSum",
    args: '{"nums": [2, 7, 11, 15], "target": 9}',
    code: [
      "def twoSum(nums, target):",
      "    seen = {}",
      "    for i, num in enumerate(nums):",
      "        complement = target - num",
      "        if complement in seen:",
      "            return [seen[complement], i]",
      "        seen[num] = i",
      "    return [-1, -1]",
    ].join("\n"),
  },
  java: {
    fn: "twoSum",
    args: '{"nums": [2, 7, 11, 15], "target": 9}',
    code: [
      "import java.util.*;",
      "",
      "public class Solution {",
      "    public int[] twoSum(int[] nums, int target) {",
      "        Map<Integer, Integer> seen = new HashMap<>();",
      "        for (int i = 0; i < nums.length; i++) {",
      "            int complement = target - nums[i];",
      "            if (seen.containsKey(complement)) {",
      "                return new int[]{seen.get(complement), i};",
      "            }",
      "            seen.put(nums[i], i);",
      "        }",
      "        return new int[]{-1, -1};",
      "    }",
      "}",
    ].join("\n"),
  },
};

interface Props {
  onTraced: (result: AnalysisResult, historyText: string) => void;
}

export function TracePanel({ onTraced }: Props) {
  const [lang, setLang] = useState<TraceLanguage>("python");
  const [code, setCode] = useState(SAMPLES.python.code);
  const [fnName, setFnName] = useState(SAMPLES.python.fn);
  const [argsText, setArgsText] = useState(SAMPLES.python.args);
  const [stdinText, setStdinText] = useState("");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function switchLang(next: TraceLanguage) {
    setLang(next);
    setCode(SAMPLES[next].code);
    setArgsText(SAMPLES[next].args);
    setFnName(SAMPLES[next].fn);
    setError(null);
  }

  async function handleRun() {
    if (running || !code.trim()) return;
    setRunning(true);
    setError(null);
    try {
      let args: unknown = null;
      const trimmed = argsText.trim();
      if (trimmed) {
        try {
          args = JSON.parse(trimmed);
        } catch {
          throw new Error("Inputs must be valid JSON — e.g. {\"nums\": [2, 7], \"target\": 9} or [2, 7, 9]");
        }
      }
      const run = await runTrace({
        language: lang,
        code,
        functionName: fnName.trim() || undefined,
        args,
        stdin: stdinText,
      });
      if (run.snapshots.length === 0) {
        const detail = (run.error ?? "No steps were recorded")
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
          .pop();
        throw new Error(detail ?? "No steps were recorded");
      }
      const result = traceResultToAnalysis(run, lang, code);
      if (!result.dryRun.length) throw new Error("The trace produced no visualizable steps");
      const title = `${run.entryName || fnName || "trace"} (${lang === "python" ? "Python traced" : "Java traced"})`;
      onTraced(result, `${title}\n\nInputs: ${trimmed || "{}"}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  const inputCls =
    "w-full bg-transparent font-mono text-xs outline-none placeholder:text-dim resize-none";
  const boxCls = "border px-3 py-2 rounded-lg";
  const boxStyle = { borderColor: "var(--line)", background: "var(--ink)" } as const;

  return (
    <div className="p-3 flex flex-col gap-3 border-b" style={{ borderColor: "var(--line)" }}>
      <p className="font-mono text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
        › paste your own code, give it inputs as JSON, and watch the{" "}
        <span style={{ color: "var(--fg)" }}>real execution</span> — recorded locally, no AI involved.
        Switching language loads a fresh sample.
      </p>

      <div className="flex items-center gap-2">
        {(["python", "java"] as const).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => switchLang(l)}
            aria-pressed={lang === l}
            className="font-mono text-xs px-3 py-1.5 border rounded-lg transition-colors"
            style={{
              background: lang === l ? "var(--acid)" : "transparent",
              borderColor: lang === l ? "var(--acid)" : "var(--line)",
              color: lang === l ? "var(--ink)" : "var(--dim)",
              fontWeight: lang === l ? 700 : 400,
            }}
          >
            {l === "python" ? "Python" : "Java"}
          </button>
        ))}
        <span className="font-mono text-[10px]" style={{ color: "var(--dim)" }}>
          {lang === "python"
            ? "runs in Pyodide (sys.settrace)"
            : "runs in the built-in Java-subset interpreter"}
        </span>
      </div>

      <div className={boxCls} style={boxStyle}>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={11}
          spellCheck={false}
          disabled={running}
          aria-label={`${lang} code to trace`}
          className={`${inputCls} leading-relaxed`}
          style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div className={boxCls} style={boxStyle}>
          <label className="font-mono text-[10px] uppercase tracking-widest block mb-1" style={{ color: "var(--dim)" }}>
            entry function (blank = auto)
          </label>
          <input
            value={fnName}
            onChange={(e) => setFnName(e.target.value)}
            disabled={running}
            placeholder={lang === "python" ? "twoSum" : "twoSum"}
            className="w-full bg-transparent font-mono text-xs outline-none placeholder:text-dim"
            style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
          />
        </div>
        <div className={boxCls} style={boxStyle}>
          <label className="font-mono text-[10px] uppercase tracking-widest block mb-1" style={{ color: "var(--dim)" }}>
            stdin lines (for input() / Scanner)
          </label>
          <textarea
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
            disabled={running}
            rows={1}
            placeholder="optional"
            className={inputCls}
            style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
          />
        </div>
      </div>

      <div className={boxCls} style={boxStyle}>
        <label className="font-mono text-[10px] uppercase tracking-widest block mb-1" style={{ color: "var(--dim)" }}>
          inputs (JSON — object by parameter name, or positional array)
        </label>
        <textarea
          value={argsText}
          onChange={(e) => setArgsText(e.target.value)}
          disabled={running}
          rows={2}
          spellCheck={false}
          className={inputCls}
          style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
          aria-label="Trace inputs as JSON"
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 font-mono text-xs" style={{ color: "var(--bad)" }} role="alert">
          <AlertCircle size={13} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end">
        <button
          onClick={handleRun}
          disabled={running || !code.trim()}
          className="flex items-center gap-2 font-mono text-xs px-5 py-2.5 border rounded-lg font-bold transition-colors disabled:opacity-40"
          style={{
            background: running ? "transparent" : "var(--acid)",
            borderColor: running ? "var(--line)" : "var(--acid)",
            color: running ? "var(--fg)" : "var(--ink)",
          }}
        >
          {running ? (
            <>
              <Loader2 size={12} className="animate-spin" />
              {lang === "python" ? "TRACING (LOADING PYTHON MAY TAKE A FEW SECONDS)…" : "TRACING…"}
            </>
          ) : (
            <>
              <Play size={12} /> RUN TRACE →
            </>
          )}
        </button>
      </div>
    </div>
  );
}
