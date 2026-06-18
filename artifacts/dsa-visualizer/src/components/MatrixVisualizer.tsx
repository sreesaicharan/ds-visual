import type { MatrixState } from "@/lib/ai/types";

interface Props {
  matrixState: MatrixState;
}

const CELL_SIZE = 36;
const CELL_GAP = 3;

export function MatrixVisualizer({ matrixState }: Props) {
  const { name, cells, pointers } = matrixState;

  if (!cells || cells.length === 0) return null;

  const pointerMap = new Map<string, { name: string; color: string }[]>();
  for (const p of pointers ?? []) {
    const key = `${p.row},${p.col}`;
    if (!pointerMap.has(key)) pointerMap.set(key, []);
    pointerMap.get(key)!.push({ name: p.name, color: p.color });
  }

  const numCols = Math.max(...cells.map((row) => row.length));
  const gridW = numCols * (CELL_SIZE + CELL_GAP) - CELL_GAP;
  const gridH = cells.length * (CELL_SIZE + CELL_GAP) - CELL_GAP;

  return (
    <div>
      <p className="text-xs font-semibold mb-2" style={{ color: "#e879f9" }}>
        {name}
      </p>
      <div
        className="rounded-xl p-3 overflow-x-auto"
        style={{ background: "rgba(232,121,249,0.05)", border: "1px solid rgba(232,121,249,0.15)" }}
      >
        {/* Column index headers */}
        <div className="flex gap-0 mb-1" style={{ gap: CELL_GAP, marginLeft: 24 }}>
          {Array.from({ length: numCols }).map((_, c) => (
            <div
              key={c}
              className="flex items-center justify-center text-xs font-mono"
              style={{ width: CELL_SIZE, color: "rgba(255,255,255,0.2)", fontSize: 10 }}
            >
              {c}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: CELL_GAP, width: gridW + 24 }}>
          {cells.map((row, r) => (
            <div key={r} style={{ display: "flex", gap: CELL_GAP, alignItems: "center" }}>
              {/* Row index */}
              <div
                className="flex items-center justify-center text-xs font-mono flex-shrink-0"
                style={{ width: 18, color: "rgba(255,255,255,0.2)", fontSize: 10 }}
              >
                {r}
              </div>

              {row.map((cell, c) => {
                const ptrs = pointerMap.get(`${r},${c}`);
                const isHighlighted = cell.highlighted;
                const isVisited = cell.visited;

                const bg = cell.color
                  ? cell.color
                  : isHighlighted
                  ? "#e879f9"
                  : isVisited
                  ? "rgba(232,121,249,0.2)"
                  : "rgba(255,255,255,0.04)";

                const border = cell.color
                  ? cell.color
                  : isHighlighted
                  ? "#e879f9"
                  : isVisited
                  ? "rgba(232,121,249,0.35)"
                  : "rgba(255,255,255,0.1)";

                const borderWidth = ptrs ? 2 : isHighlighted ? 2 : 1;
                const borderColor = ptrs ? ptrs[0].color : border;

                return (
                  <div
                    key={c}
                    className="relative flex items-center justify-center rounded-md font-mono text-xs transition-all"
                    style={{
                      width: CELL_SIZE,
                      height: CELL_SIZE,
                      background: bg,
                      border: `${borderWidth}px solid ${borderColor}`,
                      color: isHighlighted ? "#fff" : "rgba(255,255,255,0.7)",
                      fontWeight: isHighlighted ? 700 : 500,
                      flexShrink: 0,
                      boxShadow: isHighlighted
                        ? `0 0 10px ${cell.color ?? "#e879f9"}60`
                        : undefined,
                    }}
                  >
                    {String(cell.value)}
                    {ptrs && (
                      <div
                        className="absolute -top-5 left-1/2 -translate-x-1/2 flex gap-0.5"
                        style={{ whiteSpace: "nowrap" }}
                      >
                        {ptrs.map((p) => (
                          <span
                            key={p.name}
                            className="text-xs font-bold px-1 rounded"
                            style={{
                              background: p.color + "30",
                              color: p.color,
                              fontSize: 9,
                              lineHeight: "16px",
                            }}
                          >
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

        {/* Grid size label */}
        <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.2)", fontSize: 10 }}>
          {cells.length}×{numCols}
          {(gridW > 400 || gridH > 400) && " — scroll →"}
        </p>
      </div>
    </div>
  );
}
