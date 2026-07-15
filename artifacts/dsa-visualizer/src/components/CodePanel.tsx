import { useEffect, useRef, useState } from "react";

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
  const activeLineRef = useRef<HTMLDivElement>(null);

  const activeCode = lang === "python" ? code : lang === "java" ? javaCode : cppCode;
  const lines = activeCode.split("\n");

  useEffect(() => {
    if (lang === "python" && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [highlightStart, lang]);

  return (
    <div className="border overflow-hidden h-full flex flex-col" style={{ background: "#000", borderColor: "rgba(255,255,255,0.12)" }}>
      {/* Title bar */}
      <div
        className="px-3 py-2 flex items-center gap-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
      >
        <div className="flex items-center border" style={{ borderColor: "rgba(255,255,255,0.12)" }}>
          {(Object.keys(LANG_LABELS) as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className="px-3 py-1 font-mono transition-all"
              style={{
                background: lang === l ? "#fff" : "transparent",
                color: lang === l ? "#000" : "rgba(255,255,255,0.3)",
                fontWeight: lang === l ? 700 : 400,
                fontSize: 11,
                letterSpacing: "0.05em",
                borderRight: l !== "cpp" ? "1px solid rgba(255,255,255,0.1)" : "none",
              }}
            >
              {LANG_LABELS[l].label}
            </button>
          ))}
        </div>

        <span className="ml-auto font-mono" style={{ color: "rgba(255,255,255,0.18)", fontSize: 10 }}>
          {LANG_LABELS[lang].file}
        </span>
      </div>

      {/* Code */}
      <div className="overflow-y-auto flex-1 py-1">
        <pre className="text-sm leading-6">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isActive = lang === "python" && lineNum >= highlightStart && lineNum <= highlightEnd;
            return (
              <div
                key={i}
                ref={isActive ? activeLineRef : null}
                className="flex transition-colors"
                style={{
                  backgroundColor: isActive ? "rgba(255,255,255,0.08)" : "transparent",
                  borderLeft: isActive ? "2px solid #fff" : "2px solid transparent",
                }}
              >
                <span
                  className="select-none text-right px-3 w-10 flex-shrink-0 font-mono text-xs leading-6"
                  style={{ color: isActive ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.15)" }}
                >
                  {lineNum}
                </span>
                <span
                  className="font-mono text-sm px-2 whitespace-pre leading-6"
                  style={{ color: isActive ? "#fff" : "rgba(255,255,255,0.5)" }}
                >
                  {line || " "}
                </span>
              </div>
            );
          })}
        </pre>
      </div>

      {lang !== "python" && (
        <div className="px-3 py-1.5 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <span className="font-mono" style={{ color: "rgba(255,255,255,0.18)", fontSize: 10 }}>
            ℹ line sync follows python
          </span>
        </div>
      )}
    </div>
  );
}
