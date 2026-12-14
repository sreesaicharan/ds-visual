import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLocation } from "wouter";
import { SquareTerminal } from "lucide-react";

interface Props {
  code: string;
  javaCode: string;
  cppCode: string;
  highlightStart: number;
  highlightEnd: number;
}

type Lang = "python" | "java" | "cpp";

/* ── Lightweight IDE-style syntax coloring (VS Code / PyCharm inspired) ── */
const KEYWORDS: Record<Lang, Set<string>> = {
  python: new Set(
    "def return if elif else for while import from as class pass break continue try except finally with lambda yield raise async await global nonlocal assert del and or not in is".split(" "),
  ),
  java: new Set(
    "public private protected static final class interface extends implements return if else for while new void int long double float boolean char byte short this super break continue try catch finally throw throws abstract enum instanceof switch case default synchronized volatile transient var".split(" "),
  ),
  cpp: new Set(
    "int long double float bool char void class struct public private protected virtual return if else for while new delete this break continue try catch throw template typename namespace using const static auto signed unsigned operator friend override".split(" "),
  ),
};
const BOOL_WORDS = new Set(["True", "False", "None", "true", "false", "null", "nullptr"]);
const BUILTIN_WORDS = new Set(
  "print len range int float str bool list dict set tuple sum min max enumerate zip map filter abs sorted reversed isinstance type System Math Arrays Collections String Integer Long Double Boolean Character StringBuilder Scanner ArrayList HashMap HashSet Map List Set".split(" "),
);

function tokenizeLine(line: string, lang: Lang): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    lang === "python"
      ? /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(#[^\n]*$)|(@[\w.]+)|\b(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b|\b([A-Za-z_][\w]*)\b/g
      : /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\/\/.*$)|(@[\w.]+)|\b(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)\b|\b([A-Za-z_][\w]*)\b/g;
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(line)) !== null) {
    if (m.index > last) nodes.push(line.slice(last, m.index));
    const [, str, comment, decorator, num, word] = m;
    if (comment) {
      nodes.push(
        <span key={key++} style={{ color: "var(--dim)", fontStyle: "italic" }}>
          {comment}
        </span>,
      );
    } else if (str) {
      nodes.push(
        <span key={key++} style={{ color: "var(--ok)" }}>
          {str}
        </span>,
      );
    } else if (decorator) {
      nodes.push(
        <span key={key++} style={{ color: "var(--acid)" }}>
          {decorator}
        </span>,
      );
    } else if (num) {
      nodes.push(
        <span key={key++} style={{ color: "var(--signal)" }}>
          {num}
        </span>,
      );
    } else if (word) {
      const isCall = line[pattern.lastIndex] === "(";
      let style: CSSProperties | undefined;
      if (BOOL_WORDS.has(word)) style = { color: "var(--signal)", fontWeight: 700 };
      else if (KEYWORDS[lang].has(word)) style = { color: "var(--acid)", fontWeight: 700 };
      else if (BUILTIN_WORDS.has(word)) style = { color: "var(--brute)" };
      else if (/^[A-Z]/.test(word)) style = { color: "var(--signal)", fontWeight: 700 };
      else if (word === "self" || word === "cls") style = { color: "var(--signal)", fontStyle: "italic" };
      else if (isCall) style = { color: "var(--brute)" };
      nodes.push(style ? (
        <span key={key++} style={style}>
          {word}
        </span>
      ) : (
        word
      ));
    }
    last = pattern.lastIndex;
    if (m[0].length === 0) pattern.lastIndex++;
  }
  if (last < line.length) nodes.push(line.slice(last));
  return nodes.length ? nodes : [line || " "];
}

const LANG_LABELS: Record<Lang, { label: string; file: string }> = {
  python: { label: "PY", file: "solution.py" },
  java: { label: "JV", file: "Solution.java" },
  cpp: { label: "C+", file: "solution.cpp" },
};

export function CodePanel({ code, javaCode, cppCode, highlightStart, highlightEnd }: Props) {
  const [lang, setLang] = useState<Lang>("python");
  const [, setLocation] = useLocation();
  const activeLineRef = useRef<HTMLDivElement>(null);

  function openInCompiler() {
    try {
      sessionStorage.setItem("dsa-trace:compiler-import", code);
    } catch {
      // Storage unavailable — navigate anyway; the compiler opens with saved code.
    }
    setLocation("/compiler");
  }

  const activeCode = lang === "python" ? code : lang === "java" ? javaCode : cppCode;
  const lines = activeCode.split("\n");
  const tokenized = useMemo(
    () => lines.map((line) => tokenizeLine(line, lang)),
    [activeCode, lang], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Follow the active line smoothly — `block: "nearest"` only scrolls
  // when the line has left the viewport.
  useEffect(() => {
    if (lang === "python" && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [highlightStart, lang]);

  return (
    <div className="panel overflow-hidden h-full flex flex-col">
      {/* Title bar */}
      <div className="px-3 py-2 flex items-center gap-3 flex-shrink-0 border-b border-line">
        <div className="flex items-center border border-line rounded-lg overflow-hidden">
          {(Object.keys(LANG_LABELS) as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className="px-3 py-1 font-mono text-[11px] tracking-wider transition-colors border-r border-line last:border-r-0"
              style={{
                background: lang === l ? "var(--acid)" : "transparent",
                color: lang === l ? "var(--ink)" : "var(--dim)",
                fontWeight: lang === l ? 700 : 400,
              }}
            >
              {LANG_LABELS[l].label}
            </button>
          ))}
        </div>

        {lang === "python" && (
          <button
            onClick={openInCompiler}
            title="Open this Python code in the compiler"
            className="ml-auto flex items-center gap-1.5 font-mono text-[11px] whitespace-nowrap flex-shrink-0 border border-line px-2 py-1 rounded-lg transition-colors hover:text-fg hover:border-line-strong"
            style={{ color: "var(--dim)" }}
          >
            <SquareTerminal size={12} aria-hidden="true" />
            Open in compiler
          </button>
        )}

        <span className={`${lang === "python" ? "" : "ml-auto "}font-mono text-[10px]`} style={{ color: "var(--dim)" }}>
          {LANG_LABELS[lang].file}
        </span>
      </div>

      {/* Code (horizontal scroll keeps long lines reachable) */}
      <div className="overflow-auto flex-1 py-1">
        <pre className="text-sm leading-6">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isActive = lang === "python" && lineNum >= highlightStart && lineNum <= highlightEnd;
            const isPast = lang === "python" && lineNum < highlightStart;
            return (
              <div
                key={i}
                ref={isActive ? activeLineRef : null}
                className={`flex w-max min-w-full transition-colors ${isActive ? "bg-acid/8" : ""}`}
                style={{
                  borderLeft: isActive ? "2px solid var(--acid)" : "2px solid transparent",
                }}
              >
                <span
                  className="select-none text-right px-3 w-10 flex-shrink-0 font-mono text-xs leading-6"
                  style={{ color: isActive ? "var(--acid)" : "var(--dim)" }}
                >
                  {lineNum}
                </span>
                <span
                  className="font-mono text-sm px-2 whitespace-pre leading-6"
                  style={{ color: "var(--fg)", opacity: isPast ? 0.5 : 1 }}
                >
                  {tokenized[i]}
                </span>
              </div>
            );
          })}
        </pre>
      </div>

      {lang !== "python" && (
        <div className="px-3 py-1.5 flex-shrink-0 border-t border-line">
          <span className="font-mono text-[10px]" style={{ color: "var(--dim)" }}>
            ℹ line sync follows python
          </span>
        </div>
      )}
    </div>
  );
}
