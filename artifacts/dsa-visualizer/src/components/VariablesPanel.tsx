import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variable } from "@/lib/ai/types";
import { tint } from "../lib/motion";

interface Props {
  variables: Variable[];
}

interface Flash {
  from: string;
  to: string;
}

function formatValue(v: Variable["value"]): string {
  return v === null ? "None" : String(v);
}

export function VariablesPanel({ variables }: Props) {
  // Component-local memory of the last rendered values — used to derive the
  // `old → new` hint. No store/schema changes.
  const prevRef = useRef<Map<string, string>>(new Map());
  const [flashes, setFlashes] = useState<Record<string, Flash>>({});

  useEffect(() => {
    const changed: Record<string, Flash> = {};
    for (const v of variables) {
      const val = formatValue(v.value);
      const prev = prevRef.current.get(v.name);
      if (prev !== undefined && prev !== val) changed[v.name] = { from: prev, to: val };
      prevRef.current.set(v.name, val);
    }
    if (Object.keys(changed).length === 0) return;
    setFlashes(changed);
    const t = window.setTimeout(() => setFlashes({}), 1600);
    return () => window.clearTimeout(t);
  }, [variables]);

  if (variables.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      <AnimatePresence initial={false}>
        {variables.map((v) => {
          const flash = flashes[v.name];
          const value = formatValue(v.value);
          return (
            <motion.div
              key={v.name}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{
                opacity: 1,
                scale: flash ? [1, 1.07, 1] : 1,
                backgroundColor: flash ? tint("--acid", 0.14) : tint("--elevated", 1),
                borderColor: flash ? tint("--acid", 1) : tint("--fg", 0.08),
              }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="border px-2.5 py-1.5 font-mono text-[13px] flex items-center gap-2 rounded-lg"
            >
              <span style={{ color: "var(--dim)" }}>{v.name}</span>
              <span style={{ color: "var(--dim)" }}>=</span>
              {flash ? (
                <span className="flex items-center gap-1">
                  <span style={{ color: "var(--dim)", textDecoration: "line-through" }}>{flash.from}</span>
                  <span style={{ color: "var(--acid)" }}>→</span>
                  <span className="font-bold" style={{ color: "var(--acid)" }}>{flash.to}</span>
                </span>
              ) : (
                <span className="font-bold" style={{ color: "var(--fg)" }}>{value}</span>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
