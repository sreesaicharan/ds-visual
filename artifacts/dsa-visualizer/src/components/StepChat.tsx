import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { chatAboutStep } from "@/lib/ai/stepChat";
import type { Variable } from "@/lib/ai/types";

interface Message {
  q: string;
  a: string;
  stepNum: number;
}

interface Props {
  pattern: string;
  stepDescription: string;
  codeLines: string[];
  highlightStart: number;
  highlightEnd: number;
  variables: Variable[];
  stepNumber: number;
}

export function StepChat({ pattern, stepDescription, codeLines, highlightStart, highlightEnd, variables, stepNumber }: Props) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInput("");
    setError(null);
  }, [stepNumber]);

  async function ask() {
    if (!input.trim() || loading) return;
    const question = input.trim();
    setInput("");
    setError(null);
    setLoading(true);

    const codeSnippet = codeLines
      .slice(Math.max(0, highlightStart - 3), highlightEnd + 2)
      .join("\n");

    try {
      const answer = await chatAboutStep(question, stepDescription, codeSnippet, variables, pattern);
      setMessages((prev) => [...prev, { q: question, a: answer, stepNum: stepNumber }].slice(-4));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to get answer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border" style={{ background: "#000", borderColor: "rgba(255,255,255,0.1)" }}>
      <button
        onClick={() => {
          setOpen((v) => !v);
          if (!open) setTimeout(() => inputRef.current?.focus(), 80);
        }}
        className="w-full px-3 py-2 flex items-center gap-2 font-mono transition-colors"
        style={{
          borderBottom: open ? "1px solid rgba(255,255,255,0.07)" : "none",
          color: "rgba(255,255,255,0.3)",
        }}
      >
        <span className="text-xs">$</span>
        <span className="text-xs">
          ask about step <span style={{ color: "rgba(255,255,255,0.55)" }}>[{String(stepNumber).padStart(2, "0")}]</span>
        </span>
        <span className="ml-auto text-xs font-bold" style={{ color: "rgba(255,255,255,0.2)" }}>
          {open ? "−" : "+"}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            style={{ overflow: "hidden" }}
          >
            {/* Message history */}
            {messages.length > 0 && (
              <div
                className="px-3 py-2 space-y-3"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              >
                {messages.map((m, i) => (
                  <div key={i}>
                    <p className="font-mono text-xs mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>
                      <span style={{ color: "rgba(255,255,255,0.18)" }}>[{String(m.stepNum).padStart(2, "0")}]</span>
                      {" "}› {m.q}
                    </p>
                    <p className="font-mono text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                      {m.a}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Loading indicator */}
            {loading && (
              <div
                className="px-3 py-2 flex items-center gap-2 font-mono text-xs"
                style={{
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.25)",
                }}
              >
                <span className="inline-block w-1.5 h-3 animate-pulse" style={{ background: "rgba(255,255,255,0.5)" }} />
                processing...
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                className="px-3 py-2 font-mono text-xs"
                style={{
                  borderBottom: "1px solid rgba(255,255,255,0.06)",
                  color: "rgba(255,100,100,0.8)",
                }}
              >
                ! {error}
              </div>
            )}

            {/* Input */}
            <div className="flex items-center px-3 py-2">
              <span className="font-mono text-xs mr-2" style={{ color: "rgba(255,255,255,0.25)" }}>›</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder="why does this happen here?  explain the loop condition..."
                disabled={loading}
                className="flex-1 bg-transparent font-mono text-xs outline-none"
                style={{
                  color: "rgba(255,255,255,0.75)",
                  caretColor: "#fff",
                }}
              />
              <style>{`input::placeholder { color: rgba(255,255,255,0.18); font-family: inherit; }`}</style>
              {!loading && input.trim() && (
                <button
                  onClick={ask}
                  className="ml-2 font-mono text-xs transition-colors"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                >
                  ↵
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
