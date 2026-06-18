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
  if (n === 1) {
    pos.set(nodeIds[0], { x: cx, y: cy });
    return pos;
  }
  nodeIds.forEach((id, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    pos.set(id, {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    });
  });
  return pos;
}

function arrowPoints(x1: number, y1: number, x2: number, y2: number, r: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return { ex: x2, ey: y2 };
  const ux = dx / len;
  const uy = dy / len;
  return { ex: x2 - ux * (r + 4), ey: y2 - uy * (r + 4) };
}

export function GraphVisualizer({ graphState }: Props) {
  const { nodes, edges, visitedNodes, name, directed } = graphState;
  const visitedSet = new Set(visitedNodes);
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const n = nodes.length;
  const r = Math.min(140, Math.max(80, n * 22));
  const cx = r + NODE_R + 16;
  const cy = r + NODE_R + 16;
  const svgSize = (r + NODE_R + 20) * 2;

  const pos = useMemo(
    () => circularLayout(nodes.map((n) => n.id), cx, cy, r),
    [nodes, cx, cy, r],
  );

  const isDirected = directed ?? edges.some((e) => e.directed);

  return (
    <div>
      <p className="text-xs font-semibold mb-2" style={{ color: "#f59e0b" }}>
        {name}
        {isDirected && (
          <span
            className="ml-2 text-xs px-1.5 py-0.5 rounded"
            style={{ background: "rgba(245,158,11,0.12)", color: "#fbbf24", fontSize: 10 }}
          >
            directed
          </span>
        )}
      </p>
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.15)" }}
      >
        <svg width={svgSize} height={svgSize} style={{ display: "block" }}>
          <defs>
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="rgba(255,255,255,0.25)" />
            </marker>
            <marker
              id="arrowhead-highlight"
              markerWidth="8"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="#f59e0b" />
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
                  x1={isDirected ? sx : from.x}
                  y1={isDirected ? sy : from.y}
                  x2={ex}
                  y2={ey}
                  stroke={isHl ? "#f59e0b" : "rgba(255,255,255,0.15)"}
                  strokeWidth={isHl ? 2 : 1.5}
                  markerEnd={isDirected ? (isHl ? "url(#arrowhead-highlight)" : "url(#arrowhead)") : undefined}
                />
                {edge.weight != null && (
                  <text
                    x={midX}
                    y={midY - 6}
                    textAnchor="middle"
                    fontSize={10}
                    fill={isHl ? "#fbbf24" : "rgba(255,255,255,0.4)"}
                    fontFamily="monospace"
                  >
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
            const fillColor = node.color
              ? node.color
              : isHighlighted
              ? "#f59e0b"
              : isVisited
              ? "rgba(245,158,11,0.25)"
              : "rgba(255,255,255,0.06)";
            const strokeColor = node.color
              ? node.color
              : isHighlighted
              ? "#f59e0b"
              : isVisited
              ? "rgba(245,158,11,0.5)"
              : "rgba(255,255,255,0.15)";

            return (
              <g key={node.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={NODE_R}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 2 : 1.5}
                />
                <text
                  x={p.x}
                  y={p.y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={12}
                  fontFamily="monospace"
                  fontWeight={isHighlighted ? "700" : "500"}
                  fill={isHighlighted ? "#fff" : "rgba(255,255,255,0.8)"}
                >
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
