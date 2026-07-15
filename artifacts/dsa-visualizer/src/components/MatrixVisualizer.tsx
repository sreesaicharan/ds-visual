import type { MatrixState } from "@/lib/ai/types";

interface Props {
  matrixState: MatrixState;
}

const CELL_SIZE = 36;
const CELL_GAP = 2;

export function MatrixVisualizer({ matrixState }: Props) {
  const { name, cells, pointers } = matrixState;
  if (!cells || cells.length === 0) return null;

  const pointerMap = new Map<string, { name: string }[]>();
  for (const p of pointers ?? []) {
    const key = `${p.row},${p.col}`;
    if (!pointerMap.has(key)) pointerMap.set(key, []);
    pointerMap.get(key)!.push({ name: p.name });
  }

  const numCols = Math.max(...cells.map((row) => row.length));
  const gridW = numCols * (CELL_SIZE + CELL_GAP) - CELL_GAP;

  return (
    <div>
      <p className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
        {name}
      </p>
      <div className="border p-3 overflow-x-auto" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.1)" }}>
        {/* Column headers */}
        <div className="flex mb-1" style={{ gap: CELL_GAP, marginLeft: 24 }}>
          {Array.from({ length: numCols }).map((_, c) => (
            <div key={c} className="flex items-center justify-center font-mono" style={{ width: CELL_SIZE, color: "rgba(255,255,255,0.2)", fontSize: 9 }}>
              {c}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: CELL_GAP, width: gridW + 24 }}>
          {cells.map((row, r) => (
            <div key={r} style={{ display: "flex", gap: CELL_GAP, alignItems: "center" }}>
              <div className="flex items-center justify-center font-mono flex-shrink-0" style={{ width: 18, color: "rgba(255,255,255,0.2)", fontSize: 9 }}>
                {r}
              </div>
              {row.map((cell, c) => {
                const ptrs = pointerMap.get(`${r},${c}`);
                const isHighlighted = cell.highlighted;
                const isVisited = cell.visited;
                const bg = isHighlighted ? "#fff" : isVisited ? "rgba(255,255,255,0.1)" : "transparent";
                const border = isHighlighted ? "#fff" : isVisited ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.1)";
                const borderWidth = ptrs ? 2 : 1;
                const borderColor = ptrs ? "rgba(255,255,255,0.6)" : border;

                return (
                  <div
                    key={c}
                    className="relative flex items-center justify-center font-mono text-xs"
                    style={{
                      width: CELL_SIZE, height: CELL_SIZE,
                      background: bg,
                      border: `${borderWidth}px solid ${borderColor}`,
                      color: isHighlighted ? "#000" : isVisited ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.5)",
                      fontWeight: isHighlighted ? 700 : 400,
                      flexShrink: 0,
                    }}
                  >
                    {String(cell.value)}
                    {ptrs && (
                      <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex gap-0.5" style={{ whiteSpace: "nowrap" }}>
                        {ptrs.map((p) => (
                          <span key={p.name} className="font-mono border px-0.5" style={{ background: "#fff", color: "#000", fontSize: 8, lineHeight: "14px", borderColor: "#fff" }}>
                            {p.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p className="font-mono mt-2" style={{ color: "rgba(255,255,255,0.18)", fontSize: 9 }}>
          {cells.length}×{numCols}
        </p>
      </div>
    </div>
  );
}
