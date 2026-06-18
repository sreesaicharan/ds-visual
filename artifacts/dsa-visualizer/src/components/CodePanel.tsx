import { useEffect, useRef, useState } from "react";

interface Props {
  code: string;
  javaCode: string;
  highlightStart: number;
  highlightEnd: number;
}

type Lang = "python" | "java";

export function CodePanel({ code, javaCode, highlightStart, highlightEnd }: Props) {
  const [lang, setLang] = useState<Lang>("python");
  const activeLineRef = useRef<HTMLDivElement>(null);

  const activeCode = lang === "python" ? code : javaCode;
  const lines = activeCode.split("\n");

  useEffect(() => {
    if (lang === "python" && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [highlightStart, lang]);

  return (
    <div
      className="rounded-xl border overflow-hidden h-full flex flex-col"
      style={{ background: "#0b0f1a", borderColor: "rgba(255,255,255,0.07)" }}
    >
      {/* Title bar */}
      <div
        className="px-4 py-2.5 flex items-center gap-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        {/* Traffic lights */}
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f57" }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#febc2e" }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#28c840" }} />
        </div>

        {/* Language tabs */}
        <div
          className="flex items-center rounded-lg p-0.5 ml-2"
          style={{ background: "rgba(255,255,255,0.05)" }}
        >
          {(["python", "java"] as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className="px-3 py-1 rounded-md text-xs font-semibold transition-all"
              style={{
                background: lang === l ? "rgba(255,255,255,0.1)" : "transparent",
                color: lang === l ? "#fff" : "rgba(255,255,255,0.35)",
                letterSpacing: "0.02em",
              }}
            >
              {l === "python" ? "Python" : "Java"}
            </button>
          ))}
        </div>

        <span className="ml-auto text-xs font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
          {lang === "python" ? "solution.py" : "Solution.java"}
        </span>
      </div>

      {/* Code lines */}
      <div className="overflow-y-auto flex-1 py-2">
        <pre className="text-sm leading-6">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isActive =
              lang === "python" && lineNum >= highlightStart && lineNum <= highlightEnd;

            return (
              <div
                key={i}
                ref={isActive ? activeLineRef : null}
                className="flex transition-colors"
                style={{
                  backgroundColor: isActive ? "rgba(249,115,22,0.12)" : "transparent",
                  borderLeft: isActive ? "2px solid #f97316" : "2px solid transparent",
                }}
              >
                <span
                  className="select-none text-right px-3 w-10 flex-shrink-0 font-mono text-xs leading-6"
                  style={{ color: isActive ? "#fb923c" : "rgba(255,255,255,0.18)" }}
                >
                  {lineNum}
                </span>
                <span
                  className="font-mono text-sm px-2 whitespace-pre leading-6"
                  style={{ color: isActive ? "#f1f5f9" : "rgba(255,255,255,0.6)" }}
                >
                  {line || " "}
                </span>
              </div>
            );
          })}
        </pre>
      </div>

      {lang === "java" && (
        <div
          className="px-4 py-2 flex items-center gap-2 flex-shrink-0"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          <span
            className="text-xs px-2 py-0.5 rounded"
            style={{ background: "rgba(245,158,11,0.1)", color: "#fbbf24" }}
          >
            ℹ Line sync follows Python — switch tabs to see step highlights
          </span>
        </div>
      )}
    </div>
  );
}
