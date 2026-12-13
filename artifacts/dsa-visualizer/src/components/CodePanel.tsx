import { useEffect, useRef, useState } from "react";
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
            className="ml-auto flex items-center gap-1.5 font-mono text-[11px] border border-line px-2 py-1 rounded-lg transition-colors hover:text-fg hover:border-line-strong"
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
                  style={{ color: isActive ? "var(--fg)" : isPast ? "var(--dim)" : "var(--fg)" }}
                >
                  {line || " "}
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
