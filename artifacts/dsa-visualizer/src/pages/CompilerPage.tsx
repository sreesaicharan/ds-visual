import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { Eraser, Play, RotateCcw, Square } from "lucide-react";
import { AppHeader } from "../components/layout/AppHeader";
import { CodeEditor } from "../components/compiler/CodeEditor";
import { OutputPanel } from "../components/compiler/OutputPanel";
import { usePython, type OutputChunk, type PythonStatus } from "../lib/compiler/usePython";
import { ResizeDivider, usePersistedSize } from "../components/ResizeDivider";
import "./CompilerPage.css";

const STARTER_CODE = `# In-browser Python — runs entirely in your browser (Pyodide).
# Add lines in the Input tab for input(), then hit Run.

name = input("What's your name? ")
print(f"Hello, {name}!")

numbers = [1, 2, 3, 4, 5]
print(f"sum({numbers}) = {sum(numbers)}")
`;

const CODE_STORAGE_KEY = "dsa-trace:compiler-code";

function loadSavedCode(): string {
  try {
    return localStorage.getItem(CODE_STORAGE_KEY) ?? STARTER_CODE;
  } catch {
    return STARTER_CODE;
  }
}

const SETTINGS_STORAGE_KEY = "dsa-trace:compiler-settings";
const IMPORT_STORAGE_KEY = "dsa-trace:compiler-import";

interface CompilerSettings {
  fontSize: number;
  tabSize: number;
}

function loadSettings(): CompilerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CompilerSettings>;
      return {
        fontSize: parsed.fontSize === 12 || parsed.fontSize === 16 ? parsed.fontSize : 14,
        tabSize: parsed.tabSize === 2 ? 2 : 4,
      };
    }
  } catch {
    // Corrupt/unavailable storage — fall through to defaults.
  }
  return { fontSize: 14, tabSize: 4 };
}

const TEMPLATES: Record<string, { label: string; code: string; stdin?: string }> = {
  hello: { label: "Hello world", code: STARTER_CODE },
  twosum: {
    label: "Two Sum",
    stdin: "4\n9\n2 7 11 15\n",
    code: [
      "# Two Sum: read n and target, then n numbers (see Input tab).",
      "values = []",
      "while True:",
      "    try:",
      "        values.extend(map(int, input().split()))",
      "    except EOFError:",
      "        break",
      "",
      "n, target = values[0], values[1]",
      "nums = values[2 : 2 + n]",
      "seen = {}",
      "answer = -1",
      "for i, x in enumerate(nums):",
      "    if target - x in seen:",
      "        answer = [seen[target - x], i]",
      "        break",
      "    seen[x] = i",
      "print(answer)",
    ].join("\n"),
  },
  stdin: {
    label: "Read input (stdin)",
    stdin: "3\n1\n2\n3\n",
    code: [
      "# Read a count, then that many integers from stdin; print their sum.",
      "# Input tab:",
      "#   3      <- how many numbers follow",
      "#   1",
      "#   2",
      "#   3",
      "values = []",
      "while True:",
      "    try:",
      "        line = input()",
      "    except EOFError:",
      "        break",
      "    if line.strip():",
      "        values.append(int(line))",
      "",
      "count = values[0] if values else 0",
      "print(sum(values[1 : 1 + count]))",
    ].join("\n"),
  },
};

const JAVA_STARTER = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("What's your name? ");
        String name = sc.nextLine();
        System.out.println("Hello, " + name + "!");

        int[] numbers = {1, 2, 3, 4, 5};
        int sum = 0;
        for (int i = 0; i < numbers.length; i++) {
            sum += numbers[i];
        }
        System.out.println("sum = " + sum);
    }
}
`;

const JAVA_CODE_STORAGE_KEY = "dsa-trace:compiler-code-java";

function loadSavedJavaCode(): string {
  try {
    return localStorage.getItem(JAVA_CODE_STORAGE_KEY) ?? JAVA_STARTER;
  } catch {
    return JAVA_STARTER;
  }
}

const JAVA_TEMPLATES: Record<string, { label: string; code: string; stdin?: string }> = {
  hello: { label: "Hello world", code: JAVA_STARTER },
  twosum: {
    label: "Two Sum",
    stdin: "4\n9\n2 7 11 15\n",
    code: [
      "import java.util.*;",
      "",
      "public class Main {",
      "    public static void main(String[] args) {",
      "        Scanner sc = new Scanner(System.in);",
      "        int n = sc.nextInt();",
      "        int target = sc.nextInt();",
      "        int[] nums = new int[n];",
      "        for (int i = 0; i < n; i++) {",
      "            nums[i] = sc.nextInt();",
      "        }",
      "        Map<Integer, Integer> seen = new HashMap<>();",
      "        for (int i = 0; i < nums.length; i++) {",
      "            int complement = target - nums[i];",
      "            if (seen.containsKey(complement)) {",
      '                System.out.println(seen.get(complement) + " " + i);',
      "                return;",
      "            }",
      "            seen.put(nums[i], i);",
      "        }",
      '        System.out.println(-1);',
      "    }",
      "}",
    ].join("\n"),
  },
};

const STATUS_LABEL: Record<PythonStatus, string> = {
  loading: "Loading Python…",
  ready: "Ready",
  running: "Running…",
  error: "Worker error",
};

const STATUS_COLOR: Record<PythonStatus, string> = {
  loading: "var(--dim)",
  ready: "var(--ok)",
  running: "var(--signal)",
  error: "var(--bad)",
};

export function CompilerPage() {
  const [lang, setLang] = useState<"python" | "java">("python");
  const [code, setCode] = useState(loadSavedCode);
  const [javaCode, setJavaCode] = useState(loadSavedJavaCode);
  const [stdin, setStdin] = useState("World\n");
  const { status, output, lastMs, errorLine, outcome, run, stop, clearOutput, clearErrorLine, retry } =
    usePython();
  const [settings, setSettings] = useState(loadSettings);
  const [templateKey, setTemplateKey] = useState("");
  const [focusLine, setFocusLine] = useState<{ line: number; nonce: number } | null>(null);
  const [outputW, setOutputW] = usePersistedSize("dsa-trace:compiler-output-width", 400, 260, 760);
  const [javaLines, setJavaLines] = useState<OutputChunk[]>([]);
  const [javaRunning, setJavaRunning] = useState(false);
  const [javaMs, setJavaMs] = useState<number | undefined>(undefined);
  const javaIdRef = useRef(0);
  const runJavaRef = useRef<() => Promise<void>>(async () => {});

  const activeCode = lang === "python" ? code : javaCode;
  const activeStatus: PythonStatus =
    lang === "java" ? (javaRunning ? "running" : "ready") : status;
  const activeOutput = lang === "java" ? javaLines : output;
  const activeMs = lang === "java" ? javaMs : lastMs;

  const langRef = useRef(lang);
  langRef.current = lang;
  const codeRef = useRef(activeCode);
  codeRef.current = activeCode;
  const stdinRef = useRef(stdin);
  stdinRef.current = stdin;
  const runningRef = useRef(false);
  useEffect(() => {
    runningRef.current = langRef.current === "java" ? javaRunning : status === "running";
  }, [status, lang, javaRunning]);

  // Persist editor settings (best-effort).
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage unavailable — settings still apply for this session.
    }
  }, [settings]);

  // Code handed over from the visualizer ("Open in compiler"): confirm
  // before replacing existing non-starter editor content.
  const importCheckedRef = useRef(false);
  useEffect(() => {
    if (importCheckedRef.current) return;
    importCheckedRef.current = true;
    let imported: string | null = null;
    try {
      imported = sessionStorage.getItem(IMPORT_STORAGE_KEY);
      sessionStorage.removeItem(IMPORT_STORAGE_KEY);
    } catch {
      return;
    }
    if (!imported) return;
    const current = codeRef.current;
    if (current.trim() === STARTER_CODE.trim() || current.trim() === "") {
      setLang("python");
      setCode(imported);
    } else if (
      current !== imported &&
      window.confirm("Open the code from the visualizer? This replaces your current editor code.")
    ) {
      setLang("python");
      setCode(imported);
    }
  }, []);

  // Page shortcuts: Ctrl/Cmd+Enter runs, Esc stops (only while running).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (!runningRef.current) {
          if (langRef.current === "java") void runJavaRef.current();
          else run(codeRef.current, stdinRef.current);
        }
      } else if (e.key === "Escape" && runningRef.current && langRef.current === "python") {
        stop("manual");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [run, stop]);

  // Debounced autosave (best-effort).
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(CODE_STORAGE_KEY, code);
      } catch {
        // Storage unavailable/quota — editing still works.
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [code]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(JAVA_CODE_STORAGE_KEY, javaCode);
      } catch {
        // Storage unavailable/quota — editing still works.
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [javaCode]);

  const running = activeStatus === "running";
  const runDisabled = lang === "python" && (status === "loading" || status === "error");

  async function handleJavaRun() {
    if (javaRunning) return;
    setJavaRunning(true);
    try {
      const { runJavaMain } = await import("../lib/javaInterp");
      const started = performance.now();
      const res = runJavaMain(javaCode, stdin);
      const ms = Math.round(performance.now() - started);
      const chunks: OutputChunk[] = [];
      const nextId = () => ++javaIdRef.current;
      if (res.stdout) chunks.push({ id: nextId(), kind: "stdout", text: res.stdout });
      if (res.error) chunks.push({ id: nextId(), kind: "stderr", text: `\n${res.error}\n` });
      chunks.push({
        id: nextId(),
        kind: "system",
        text: `${res.error ? "error" : "finished"} in ${ms}ms · ${res.steps.toLocaleString()} steps · in-browser Java interpreter`,
      });
      setJavaLines(chunks);
      setJavaMs(ms);
    } finally {
      setJavaRunning(false);
    }
  }
  runJavaRef.current = handleJavaRun;

  function switchLang(next: "python" | "java") {
    setLang(next);
    setTemplateKey("");
  }

  function handleRunToggle() {
    if (lang === "java") {
      if (!javaRunning) void handleJavaRun();
      return;
    }
    if (running) stop("manual");
    else run(code, stdin);
  }

  function handleCodeChange(next: string) {
    if (langRef.current === "java") setJavaCode(next);
    else {
      setCode(next);
      clearErrorLine(); // editing clears the error gutter marker
    }
  }

  function handleReset() {
    if (langRef.current === "java") setJavaCode(JAVA_STARTER);
    else {
      setCode(STARTER_CODE);
      clearErrorLine();
    }
  }

  function handleTemplateChange(e: ChangeEvent<HTMLSelectElement>) {
    const key = e.target.value;
    setTemplateKey("");
    const templates = langRef.current === "java" ? JAVA_TEMPLATES : TEMPLATES;
    const template = templates[key];
    if (!template) return;
    if (
      activeCode.trim() !== "" &&
      !window.confirm(`Replace your current code with the “${template.label}” template?`)
    ) {
      return;
    }
    if (langRef.current === "java") setJavaCode(template.code);
    else {
      setCode(template.code);
      clearErrorLine();
    }
    if (template.stdin !== undefined) setStdin(template.stdin);
  }

  function renderRunButton(className: string) {
    return (
      <button
        onClick={handleRunToggle}
        disabled={!running && runDisabled}
        className={`compiler-run ${className}`}
        style={{
          background: running ? "var(--bad)" : "var(--acid)",
          color: running ? "var(--ink)" : "var(--ink)",
          opacity: !running && runDisabled ? 0.45 : 1,
        }}
        title={running ? "Stop execution" : "Run (Ctrl+Enter)"}
      >
        {running ? (
          <>
            <Square size={12} fill="currentColor" /> STOP
          </>
        ) : (
          <>
            <Play size={12} fill="currentColor" /> RUN
          </>
        )}
      </button>
    );
  }

  return (
    <div className="compiler-page">
      {/* ── Toolbar ─────────────────────────────────────────── */}
      <AppHeader />
      <div className="compiler-toolbar">
        <button
          type="button"
          onClick={() => switchLang("python")}
          aria-pressed={lang === "python"}
          className="compiler-tool-btn"
          style={lang === "python" ? { background: "var(--acid)", color: "var(--ink)", borderColor: "var(--acid)" } : undefined}
        >
          Python
        </button>
        <button
          type="button"
          onClick={() => switchLang("java")}
          aria-pressed={lang === "java"}
          className="compiler-tool-btn"
          style={lang === "java" ? { background: "var(--acid)", color: "var(--ink)", borderColor: "var(--acid)" } : undefined}
        >
          Java
        </button>
        <span className="compiler-badge">
          {lang === "python" ? "Pyodide 0.29.3" : "Java subset interpreter"}
        </span>

        <span className="compiler-spacer" />

        <span className="compiler-status-chip" role="status">
          <span
            className={`compiler-status-dot${activeStatus === "loading" ? " compiler-status-pulse" : ""}`}
            style={{ background: STATUS_COLOR[activeStatus] }}
          />
          {lang === "java" ? (javaRunning ? "Running…" : "Ready") : STATUS_LABEL[status]}
        </span>

        <select
          className="compiler-select"
          value={templateKey}
          onChange={handleTemplateChange}
          aria-label="Starter templates"
          title="Load a starter template"
        >
          <option value="">Templates…</option>
          {Object.entries(lang === "java" ? JAVA_TEMPLATES : TEMPLATES).map(([key, t]) => (
            <option key={key} value={key}>
              {t.label}
            </option>
          ))}
        </select>

        <label className="compiler-setting">
          Font
          <select
            className="compiler-select"
            value={settings.fontSize}
            onChange={(e) => setSettings((s) => ({ ...s, fontSize: Number(e.target.value) }))}
            aria-label="Editor font size"
            title="Editor font size"
          >
            {[12, 14, 16].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <label className="compiler-setting">
          Tab
          <select
            className="compiler-select"
            value={settings.tabSize}
            onChange={(e) => setSettings((s) => ({ ...s, tabSize: Number(e.target.value) }))}
            aria-label="Tab size (spaces)"
            title="Tab size"
          >
            {[2, 4].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <button onClick={handleReset} className="compiler-tool-btn" title="Reset to starter code">
          <RotateCcw size={12} aria-hidden="true" /> Reset
        </button>
        <button onClick={clearOutput} className="compiler-tool-btn" title="Clear output">
          <Eraser size={12} aria-hidden="true" /> Clear output
        </button>
        {renderRunButton("compiler-run-toolbar")}
      </div>

      {lang === "python" && status === "loading" && (
        <div className="compiler-progress" aria-hidden="true">
          <span />
        </div>
      )}

      {/* ── Main split ──────────────────────────────────────── */}
      <main className="compiler-main">
        <section
          className="panel compiler-editor-pane"
          aria-label="Code editor"
          style={{ "--compiler-font-size": `${settings.fontSize}px` } as CSSProperties}
        >
          <div className="compiler-pane-head">
            <span>{lang === "python" ? "main.py" : "Main.java"}</span>
            <span className="compiler-pane-hint">Ctrl+Enter to run</span>
          </div>
          <CodeEditor
            value={activeCode}
            onChange={handleCodeChange}
            onRun={() => {
              if (langRef.current === "java") void handleJavaRun();
              else run(code, stdin);
            }}
            tabSize={settings.tabSize}
            errorLine={lang === "python" ? errorLine : undefined}
            focusLine={focusLine}
            language={lang}
          />
        </section>

        <div className="hidden min-[900px]:flex flex-shrink-0">
          <ResizeDivider
            label="Resize output panel"
            onDelta={(dx) => setOutputW(outputW - dx)}
            onReset={() => setOutputW(400)}
          />
        </div>
        {lang === "python" && status === "error" ? (
          <aside className="panel compiler-output-pane compiler-failure" style={{ width: outputW }} role="alert">
            <h2 className="compiler-failure-title">Couldn't load Python</h2>
            <p className="compiler-failure-text">
              The Pyodide runtime failed to load — it is fetched from the jsDelivr CDN, so check your
              connection (or any CDN blocker) and try again.
            </p>
            <button onClick={retry} className="compiler-tool-btn compiler-failure-btn">
              Retry
            </button>
          </aside>
        ) : (
          <aside className="panel compiler-output-pane" style={{ width: outputW }} aria-label="Output">
            <OutputPanel
              lines={activeOutput}
              stdin={stdin}
              onStdinChange={setStdin}
              status={activeStatus}
              errorLine={lang === "python" ? errorLine : undefined}
              lastMs={activeMs}
              outcome={lang === "python" ? outcome : undefined}
              onClear={lang === "java" ? () => setJavaLines([]) : clearOutput}
              onJumpToLine={(line) => setFocusLine({ line, nonce: Date.now() })}
            />
          </aside>
        )}
      </main>

      <footer className="compiler-footer">
        <span>
          <kbd>Ctrl+Enter</kbd> run · <kbd>Esc</kbd> stop · code auto-saves locally
        </span>
        <span className="compiler-footer-right">runs 100% in your browser — no server</span>
      </footer>

      {/* ── Mobile bottom bar ───────────────────────────────── */}
      <div className="compiler-bottombar">{renderRunButton("compiler-run-flex")}</div>
    </div>
  );
}
