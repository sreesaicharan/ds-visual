import { useEffect, useRef } from "react";

interface Props {
  code: string;
  highlightStart: number;
  highlightEnd: number;
}

export function CodePanel({ code, highlightStart, highlightEnd }: Props) {
  const lines = code.split("\n");
  const activeLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [highlightStart]);

  return (
    <div className="bg-[#0f172a] rounded-lg border border-slate-700/60 overflow-hidden h-full flex flex-col">
      <div className="px-4 py-2 border-b border-slate-700/60 flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/70" />
        <span className="ml-2 text-xs text-slate-500 font-mono">solution.py</span>
      </div>
      <div className="overflow-y-auto flex-1 py-2">
        <pre className="text-sm leading-6">
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isActive = lineNum >= highlightStart && lineNum <= highlightEnd;

            return (
              <div
                key={i}
                ref={isActive ? activeLineRef : null}
                className="flex group px-0 transition-colors"
                style={{
                  backgroundColor: isActive ? "rgba(99, 102, 241, 0.18)" : "transparent",
                  borderLeft: isActive ? "2px solid #6366f1" : "2px solid transparent",
                }}
              >
                <span
                  className="select-none text-right px-3 w-10 flex-shrink-0 font-mono text-xs leading-6"
                  style={{ color: isActive ? "#818cf8" : "#475569" }}
                >
                  {lineNum}
                </span>
                <span
                  className="font-mono text-sm px-2 whitespace-pre leading-6"
                  style={{ color: isActive ? "#e2e8f0" : "#94a3b8" }}
                >
                  {line || " "}
                </span>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
