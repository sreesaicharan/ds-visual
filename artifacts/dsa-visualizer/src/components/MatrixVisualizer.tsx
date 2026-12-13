import { motion, AnimatePresence } from "framer-motion";
import type { MatrixState } from "@/lib/ai/types";
import {
  EASE_OUT, role, roleHex, INK,
  FLASH_RING, FLASH_RING_OFF, FLASH_TRANSITION,
  useChangeFlash,
} from "@/lib/motion";

interface Props {
  matrixState: MatrixState;
}

const CELL_SIZE = 36;
const CELL_GAP = 2;

export function MatrixVisualizer({ matrixState }: Props) {
  const { name, cells, pointers } = matrixState;

  const pointerMap = new Map<string, { name: string }[]>();
  for (const p of pointers ?? []) {
    const key = `${p.row},${p.col}`;
    if (!pointerMap.has(key)) pointerMap.set(key, []);
    pointerMap.get(key)!.push({ name: p.name });
  }

  const numCols = cells?.length ? Math.max(...cells.map((row) => row.length)) : 0;

  // Previous-step snapshot → cells whose value changed get a ~400ms flash.
  const flashKeys: string[] = [];
  cells?.forEach((row, r) => row.forEach((cell, c) => flashKeys.push(`${r}:${c}:${cell.value}`)));
  const flash = useChangeFlash(flashKeys);

  if (!cells || cells.length === 0) return null;

  const gridW = numCols * (CELL_SIZE + CELL_GAP) - CELL_GAP;

  return (
    <div>
      <p className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "var(--dim)" }}>
        {name}
      </p>
      <div className="border p-3 overflow-x-auto" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.1)" }}>
        {/* Column headers */}
        <div className="flex mb-1" style={{ gap: CELL_GAP, marginLeft: 24 }}>
          {Array.from({ length: numCols }).map((_, c) => (
            <div key={c} className="flex items-center justify-center font-mono" style={{ width: CELL_SIZE, color: "var(--dim)", fontSize: 10 }}>
              {c}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: CELL_GAP, width: gridW + 24 }}>
          {cells.map((row, r) => (
            <div key={r} style={{ display: "flex", gap: CELL_GAP, alignItems: "center" }}>
              <div className="flex items-center justify-center font-mono flex-shrink-0" style={{ width: 18, color: "var(--dim)", fontSize: 10 }}>
                {r}
              </div>
              {row.map((cell, c) => {
                const ptrs = pointerMap.get(`${r},${c}`);
                const isHighlighted = cell.highlighted;
                const isVisited = cell.visited;
                const isFlash = flash.has(r * numCols + c);

                return (
                  <motion.div
                    key={c}
                    className="relative flex items-center justify-center font-mono text-xs"
                    animate={{
                      backgroundColor: isHighlighted ? roleHex.current : isVisited ? "rgba(52,211,153,0.12)" : "rgba(255,255,255,0)",
                      borderColor: isHighlighted
                        ? roleHex.current
                        : isVisited
                          ? "rgba(52,211,153,0.45)"
                          : ptrs
                            ? roleHex.pointer
                            : "rgba(255,255,255,0.1)",
                      borderWidth: ptrs ? 2 : 1,
                      color: isHighlighted ? INK : isVisited ? roleHex.visited : "rgba(255,255,255,0.5)",
                      fontWeight: isHighlighted ? 700 : 400,
                      boxShadow: isFlash ? FLASH_RING : FLASH_RING_OFF,
                    }}
                    transition={{
                      backgroundColor: EASE_OUT,
                      borderColor: EASE_OUT,
                      borderWidth: EASE_OUT,
                      color: EASE_OUT,
                      fontWeight: EASE_OUT,
                      boxShadow: FLASH_TRANSITION,
                    }}
                    style={{ width: CELL_SIZE, height: CELL_SIZE, flexShrink: 0 }}
                  >
                    {String(cell.value)}
                    <AnimatePresence>
                      {ptrs && (
                        <motion.div
                          key={ptrs.map((p) => p.name).join(",")}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={EASE_OUT}
                          className="absolute -top-5 left-1/2 -translate-x-1/2 flex gap-0.5"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {ptrs.map((p) => (
                            <span
                              key={p.name}
                              className="font-mono border px-0.5"
                              style={{ background: role.pointer, color: "var(--ink)", fontSize: 8, lineHeight: "14px", borderColor: role.pointer }}
                            >
                              {p.name}
                            </span>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
        <p className="font-mono mt-2" style={{ color: "var(--dim)", fontSize: 9 }}>
          {cells.length}×{numCols}
        </p>
      </div>
    </div>
  );
}
