import { useMemo } from "react";
import { motion } from "framer-motion";
import type { GraphState } from "@/lib/ai/types";
import { EASE_OUT, FLASH_TRANSITION, roleHex, INK, useChangeFlash } from "@/lib/motion";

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

  // Previous-step snapshot → nodes whose value changed get a ~400ms flash.
  const flash = useChangeFlash(nodes.map((n) => `${n.id}:${n.value}`));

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
      <p className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "var(--dim)" }}>
        {name}
        {isDirected && (
          <span className="ml-2 border px-1 font-mono" style={{ borderColor: "rgba(255,255,255,0.2)", color: "var(--dim)", fontSize: 9 }}>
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
              <polygon points="0 0, 7 2.5, 0 5" fill={roleHex.current} />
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
                <motion.line
                  x1={isDirected ? sx : from.x} y1={isDirected ? sy : from.y}
                  x2={ex} y2={ey}
                  animate={{
                    stroke: isHl ? roleHex.current : "rgba(255,255,255,0.18)",
                    strokeWidth: isHl ? 2 : 1,
                  }}
                  transition={EASE_OUT}
                  markerEnd={isDirected ? (isHl ? "url(#arr-hl)" : "url(#arr)") : undefined}
                />
                {edge.weight != null && (
                  <motion.text
                    x={midX} y={midY - 6} textAnchor="middle" fontSize={9}
                    fontFamily="monospace"
                    animate={{ fill: isHl ? roleHex.current : "#94949d" }}
                    transition={EASE_OUT}
                  >
                    {String(edge.weight)}
                  </motion.text>
                )}
              </g>
            );
          })}

          {nodes.map((node, idx) => {
            const p = pos.get(node.id);
            if (!p) return null;
            const isVisited = visitedSet.has(node.id);
            const isHighlighted = node.highlighted;
            const isFlash = flash.has(idx);
            const fill = isFlash
              ? "rgba(182,255,59,0.38)"
              : isHighlighted
                ? roleHex.current
                : isVisited
                  ? "rgba(52,211,153,0.12)"
                  : "rgba(255,255,255,0.04)";
            const stroke = isFlash
              ? "rgba(182,255,59,0.9)"
              : isHighlighted
                ? roleHex.current
                : isVisited
                  ? "rgba(52,211,153,0.5)"
                  : "rgba(255,255,255,0.15)";
            const textFill = isFlash
              ? "rgba(255,255,255,0.85)"
              : isHighlighted
                ? INK
                : isVisited
                  ? roleHex.visited
                  : "rgba(255,255,255,0.55)";
            return (
              <g key={node.id}>
                <motion.circle
                  cx={p.x} cy={p.y} r={NODE_R}
                  animate={{ fill, stroke, strokeWidth: isHighlighted ? 2 : 1 }}
                  transition={{
                    fill: isFlash ? FLASH_TRANSITION : EASE_OUT,
                    stroke: EASE_OUT,
                    strokeWidth: EASE_OUT,
                  }}
                />
                <motion.text
                  x={p.x} y={p.y + 1} textAnchor="middle" dominantBaseline="middle"
                  fontSize={12} fontFamily="monospace"
                  animate={{ fill: textFill, fontWeight: isHighlighted ? 700 : 500 }}
                  transition={{ fill: isFlash ? FLASH_TRANSITION : EASE_OUT, fontWeight: EASE_OUT }}
                >
                  {String(node.value).slice(0, 4)}
                </motion.text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
