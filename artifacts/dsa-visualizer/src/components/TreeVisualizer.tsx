import { useMemo } from "react";
import type { TreeState, TreeNode } from "@/lib/ai/types";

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
      <p className="text-xs font-semibold mb-2" style={{ color: "#10b981" }}>
        {name}
      </p>
      <div
        className="rounded-xl overflow-x-auto"
        style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)" }}
      >
        <svg
          width={svgW}
          height={svgH}
          style={{ display: "block", minWidth: svgW }}
        >
          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.x1}
              y1={e.y1}
              x2={e.x2}
              y2={e.y2}
              stroke={e.highlighted ? "#10b981" : "rgba(255,255,255,0.12)"}
              strokeWidth={e.highlighted ? 2 : 1.5}
            />
          ))}

          {nodes.map((node) => {
            const p = pos.get(node.id);
            if (!p) return null;
            const cx = p.x - minX + pad;
            const cy = p.y + pad;
            const isVisited = visitedSet.has(node.id);
            const isHighlighted = node.highlighted;
            const fillColor = node.color
              ? node.color
              : isHighlighted
              ? "#10b981"
              : isVisited
              ? "rgba(16,185,129,0.25)"
              : "rgba(255,255,255,0.06)";
            const strokeColor = node.color
              ? node.color
              : isHighlighted
              ? "#10b981"
              : isVisited
              ? "rgba(16,185,129,0.5)"
              : "rgba(255,255,255,0.15)";

            return (
              <g key={node.id}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={NODE_R}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 2 : 1.5}
                />
                <text
                  x={cx}
                  y={cy + 1}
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
