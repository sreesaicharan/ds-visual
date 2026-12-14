import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { tint } from "../lib/motion";

const VALUES = [7, 2, 11, 15, 9, 4];
const TARGET = 9;

/**
 * Decorative hero visual: a pointer sweeping across a small array,
 * pausing on each cell. Static when prefers-reduced-motion is set.
 */
export function HeroVisual() {
  const prefersReduced = useReducedMotion();
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => setIdx((v) => (v + 1) % VALUES.length), 750);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const active = prefersReduced ? 2 : idx;
  const dur = prefersReduced ? 0 : 0.18;

  return (
    <div className="flex-shrink-0 select-none" aria-hidden="true">
      <div className="flex items-baseline gap-3 mb-2">
        <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          nums
        </span>
        <span className="font-mono text-[10px]" style={{ color: "var(--dim)" }}>
          target = {TARGET}
        </span>
      </div>

      <div className="flex gap-1.5">
        {VALUES.map((v, i) => {
          const on = i === active;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <motion.div
                initial={false}
                animate={{
                  backgroundColor: on ? tint("--acid", 1) : tint("--fg", 0.04),
                  borderColor: on ? tint("--acid", 1) : tint("--fg", 0.1),
                  color: on ? tint("--acid-text", 1) : tint("--dim", 1),
                  scale: on ? 1.06 : 1,
                }}
                transition={{ duration: dur }}
                className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold border"
                style={{ borderRadius: 8 }}
              >
                {v}
              </motion.div>

              <div className="h-5 flex items-center justify-center">
                <motion.span
                  initial={false}
                  animate={{ opacity: on ? 1 : 0, y: on ? 0 : -3 }}
                  transition={{ duration: dur }}
                  className="font-mono font-bold leading-none"
                  style={{ color: "var(--signal)", fontSize: 13 }}
                >
                  i
                </motion.span>
              </div>
            </div>
          );
        })}
      </div>

      <p className="font-mono text-[10px] mt-1.5" style={{ color: "var(--dim)" }}>
        compare nums[i] → target
      </p>
    </div>
  );
}
