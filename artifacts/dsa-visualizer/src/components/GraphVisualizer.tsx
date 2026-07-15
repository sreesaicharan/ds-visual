import { useMemo } from "react";
import type { GraphState } from "@/lib/ai/types";

interface Props {
  graphState: GraphState;
}

const NODE_R = 22;

function circularLayout(nodeIds: string[], cx: number, cy: number, r: number) {
  const pos = new Map<string, { x: number; y: number }>();
  const n = nodeIds.length;
  if (n === 0) return pos;
  if (n === 1) { pos.set(nodeIds[0], { x: cx, y: cy }); return pos; }
  nodeIds.forEach((id, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    pos.set(id, { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
  });
  return pos;
}

function arrowPoints(x1: number, y1: number, x2: number, y2: number, r: number) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return { ex: x2, ey: y2 };
  return { ex: x2 - (dx / len) * (r + 4), ey: y2 - (dy / len) * (r + 4) };
}

export function GraphVisualizer({ graphState }: Props) {
  const { nodes, edges, visitedNodes, name, directed } = graphState;
  const visitedSet = new Set(visitedNodes);

  const n = nodes.length;
  const r = Math.min(140, Math.max(80, n * 22));
  const cx = r + NODE_R + 16;
  const cy = r + NODE_R + 16;
  const svgSize = (r + NODE_R + 20) * 2;

  const pos = useMemo(
    () => circularLayout(nodes.map((nd) => nd.id), cx, cy, r),
    [nodes, cx, cy, r],
  );

  const isDirected = directed ?? edges.some((e) => e.directed);

  return (
    <div>
      <p className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
        {name}
        {isDirected && (
          <span className="ml-2 border px-1 font-mono" style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.35)", fontSize: 9 }}>
            directed
          </span>
        )}
      </p>
      <div className="border overflow-hidden" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.1)" }}>
        <svg width={svgSize} height={svgSize} style={{ display: "block" }}>
          <defs>
            <marker id="arr" markerWidth="7" markerHeight="5" refX="5" refY="2.5" orient="auto">
              <polygon points="0 0, 7 2.5, 0 5" fill="rgba(255,255,255,0.3)" />
            </marker>
            <marker id="arr-hl" markerWidth="7" markerHeight="5" refX="5" refY="2.5" orient="auto">
              <polygon points="0 0, 7 2.5, 0 5" fill="#fff" />
            </marker>
          </defs>

          {edges.map((edge, i) => {
            const from = pos.get(edge.from);
            const to = pos.get(edge.to);
            if (!from || !to) return null;
            const { ex, ey } = arrowPoints(from.x, from.y, to.x, to.y, NODE_R);
            const { ex: sx, ey: sy } = arrowPoints(to.x, to.y, from.x, from.y, NODE_R);
            const isHl = edge.highlighted;
            const midX = (from.x + to.x) / 2;
            const midY = (from.y + to.y) / 2;
            return (
              <g key={i}>
                <line
                  x1={isDirected ? sx : from.x} y1={isDirected ? sy : from.y}
                  x2={ex} y2={ey}
                  stroke={isHl ? "#fff" : "rgba(255,255,255,0.18)"}
                  strokeWidth={isHl ? 1.5 : 1}
                  markerEnd={isDirected ? (isHl ? "url(#arr-hl)" : "url(#arr)") : undefined}
                />
                {edge.weight != null && (
                  <text x={midX} y={midY - 6} textAnchor="middle" fontSize={9} fill={isHl ? "#fff" : "rgba(255,255,255,0.35)"} fontFamily="monospace">
                    {String(edge.weight)}
                  </text>
                )}
              </g>
            );
          })}

          {nodes.map((node) => {
            const p = pos.get(node.id);
            if (!p) return null;
            const isVisited = visitedSet.has(node.id);
            const isHighlighted = node.highlighted;
            const fill = isHighlighted ? "#fff" : isVisited ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)";
            const stroke = isHighlighted ? "#fff" : isVisited ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.15)";
            const textFill = isHighlighted ? "#000" : isVisited ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.55)";
            return (
              <g key={node.id}>
                <circle cx={p.x} cy={p.y} r={NODE_R} fill={fill} stroke={stroke} strokeWidth={isHighlighted ? 1.5 : 1} />
                <text x={p.x} y={p.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize={12} fontFamily="monospace" fontWeight={isHighlighted ? "700" : "500"} fill={textFill}>
                  {String(node.value).slice(0, 4)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
