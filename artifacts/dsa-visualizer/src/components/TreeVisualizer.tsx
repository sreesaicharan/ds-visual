import { useMemo } from "react";
import { motion } from "framer-motion";
import type { TreeState, TreeNode } from "@/lib/ai/types";
import { EASE_OUT, FLASH_TRANSITION, roleHex, INK, useChangeFlash } from "@/lib/motion";

interface Props {
  treeState: TreeState;
}

const NODE_R = 22;
const H_GAP = 52;
const V_GAP = 70;

function computeLayout(nodes: TreeNode[], rootId: string) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const pos = new Map<string, { x: number; y: number }>();
  let leafCounter = 0;

  function dfs(id: string, depth: number): number {
    const node = nodeMap.get(id);
    if (!node) return 0;
    const validChildren = node.children.filter((cid) => nodeMap.has(cid));
    if (validChildren.length === 0) {
      const x = leafCounter * H_GAP;
      leafCounter++;
      pos.set(id, { x, y: depth * V_GAP });
      return x;
    }
    const childXs = validChildren.map((cid) => dfs(cid, depth + 1));
    const x = (childXs[0] + childXs[childXs.length - 1]) / 2;
    pos.set(id, { x, y: depth * V_GAP });
    return x;
  }

  dfs(rootId, 0);
  return pos;
}

export function TreeVisualizer({ treeState }: Props) {
  const { nodes, root, visitedNodes, name } = treeState;
  const visitedSet = new Set(visitedNodes);
  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const pos = useMemo(() => computeLayout(nodes, root), [nodes, root]);

  // Previous-step snapshot → nodes whose value changed get a ~400ms flash.
  const flash = useChangeFlash(nodes.map((n) => `${n.id}:${n.value}`));

  const xs = Array.from(pos.values()).map((p) => p.x);
  const ys = Array.from(pos.values()).map((p) => p.y);
  const minX = Math.min(...xs, 0);
  const maxX = Math.max(...xs, 0);
  const maxY = Math.max(...ys, 0);
  const pad = NODE_R + 12;
  const svgW = maxX - minX + pad * 2;
  const svgH = maxY + pad * 2;

  const edges: Array<{ x1: number; y1: number; x2: number; y2: number; highlighted: boolean }> = [];
  nodes.forEach((node) => {
    const parentPos = pos.get(node.id);
    if (!parentPos) return;
    node.children.forEach((cid) => {
      const childPos = pos.get(cid);
      if (!childPos) return;
      const isHighlighted = node.highlighted || (nodeMap.get(cid)?.highlighted ?? false);
      edges.push({
        x1: parentPos.x - minX + pad,
        y1: parentPos.y + pad,
        x2: childPos.x - minX + pad,
        y2: childPos.y + pad,
        highlighted: isHighlighted,
      });
    });
  });

  return (
    <div>
      <p className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "var(--dim)" }}>
        {name}
      </p>
      <div className="border overflow-x-auto" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.1)" }}>
        <svg width={svgW} height={svgH} style={{ display: "block", minWidth: svgW }}>
          {edges.map((e, i) => (
            <motion.line
              key={i}
              x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
              animate={{
                stroke: e.highlighted ? roleHex.current : "rgba(255,255,255,0.15)",
                strokeWidth: e.highlighted ? 2 : 1,
              }}
              transition={EASE_OUT}
            />
          ))}

          {nodes.map((node, idx) => {
            const p = pos.get(node.id);
            if (!p) return null;
            const cx = p.x - minX + pad;
            const cy = p.y + pad;
            const isVisited = visitedSet.has(node.id);
            const isHighlighted = node.highlighted;
            const isFlash = flash.has(idx);
            const fill = isFlash
              ? "rgba(182,255,59,0.38)"
              : isHighlighted
                ? roleHex.current
                : isVisited
                  ? "rgba(52,211,153,0.14)"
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
                  cx={cx} cy={cy} r={NODE_R}
                  animate={{ fill, stroke, strokeWidth: isHighlighted ? 2 : 1 }}
                  transition={{
                    fill: isFlash ? FLASH_TRANSITION : EASE_OUT,
                    stroke: EASE_OUT,
                    strokeWidth: EASE_OUT,
                  }}
                />
                <motion.text
                  x={cx} y={cy + 1}
                  textAnchor="middle" dominantBaseline="middle"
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
