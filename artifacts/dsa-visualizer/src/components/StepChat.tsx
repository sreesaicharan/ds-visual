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
  /** Render inside a side-panel tab: always open, static header bar. */
  embedded?: boolean;
  /** Whether its tab is visible — used to focus the input when opened. */
  active?: boolean;
}

export function StepChat({
  pattern,
  stepDescription,
  codeLines,
  highlightStart,
  highlightEnd,
  variables,
  stepNumber,
  embedded = false,
  active = false,
}: Props) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const open = embedded || internalOpen;
  const setOpen = (v: boolean) => {
    if (embedded) return;
    setInternalOpen(v);
  };

  useEffect(() => {
    setInput("");
    setError(null);
  }, [stepNumber]);

  // When the chat tab opens, put the caret in the input.
  useEffect(() => {
    if (!embedded || !active) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [embedded, active]);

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

  const headerContent = (
    <>
      <span className="text-xs" style={{ color: "var(--acid)" }}>$</span>
      <span className="text-xs" style={{ color: "var(--dim)" }}>
        ask about step{" "}
        <span className="font-bold" style={{ color: "var(--fg)" }}>
          [{String(stepNumber).padStart(2, "0")}]
        </span>
      </span>
      {!embedded && (
        <span className="ml-auto text-xs font-bold" style={{ color: "var(--dim)" }}>
          {open ? "−" : "+"}
        </span>
      )}
    </>
  );

  return (
    <div className="panel overflow-hidden">
      {embedded ? (
        <div className="w-full px-3 py-2 flex items-center gap-2 font-mono border-b border-line">
          {headerContent}
        </div>
      ) : (
        <button
          onClick={() => {
            setOpen(!open);
            if (!open) setTimeout(() => inputRef.current?.focus(), 80);
          }}
          className="w-full px-3 py-2 flex items-center gap-2 font-mono transition-colors hover:bg-elevated"
          style={{
            borderBottom: open ? "1px solid var(--line)" : "none",
          }}
        >
          {headerContent}
        </button>
      )}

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
              <div className="px-3 py-2 space-y-3 border-b border-line">
                {messages.map((m, i) => (
                  <div key={i}>
                    <p className="font-mono text-xs mb-1" style={{ color: "var(--dim)" }}>
                      <span style={{ color: "var(--line-strong)" }}>
                        [{String(m.stepNum).padStart(2, "0")}]
                      </span>
                      {" "}› {m.q}
                    </p>
                    <p className="font-mono text-xs leading-relaxed" style={{ color: "var(--fg)" }}>
                      {m.a}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Loading indicator */}
            {loading && (
              <div
                className="px-3 py-2 flex items-center gap-2 font-mono text-xs border-b border-line"
                style={{ color: "var(--dim)" }}
              >
                <span className="inline-block w-1.5 h-3 animate-pulse" style={{ background: "var(--acid)" }} />
                processing...
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                className="px-3 py-2 font-mono text-xs border-b border-line"
                style={{ color: "var(--bad)" }}
              >
                ! {error}
              </div>
            )}

            {/* Input */}
            <div className="flex items-center px-3 py-2">
              <span className="font-mono text-xs mr-2" style={{ color: "var(--acid)" }}>›</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && ask()}
                placeholder="why does this happen here?  explain the loop condition..."
                disabled={loading}
                className="flex-1 bg-transparent font-mono text-xs outline-none placeholder:text-dim/70"
                style={{
                  color: "var(--fg)",
                  caretColor: "var(--acid)",
                }}
              />
              {!loading && input.trim() && (
                <button
                  onClick={ask}
                  className="ml-2 font-mono text-xs transition-colors"
                  style={{ color: "var(--acid)" }}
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
