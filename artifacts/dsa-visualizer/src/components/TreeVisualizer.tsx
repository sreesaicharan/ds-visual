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
      <p className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
        {name}
      </p>
      <div className="border overflow-x-auto" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.1)" }}>
        <svg width={svgW} height={svgH} style={{ display: "block", minWidth: svgW }}>
          {edges.map((e, i) => (
            <line
              key={i}
              x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
              stroke={e.highlighted ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.15)"}
              strokeWidth={e.highlighted ? 1.5 : 1}
            />
          ))}

          {nodes.map((node) => {
            const p = pos.get(node.id);
            if (!p) return null;
            const cx = p.x - minX + pad;
            const cy = p.y + pad;
            const isVisited = visitedSet.has(node.id);
            const isHighlighted = node.highlighted;
            const fill = isHighlighted ? "#fff" : isVisited ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.04)";
            const stroke = isHighlighted ? "#fff" : isVisited ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.15)";
            const textFill = isHighlighted ? "#000" : isVisited ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.55)";

            return (
              <g key={node.id}>
                <circle cx={cx} cy={cy} r={NODE_R} fill={fill} stroke={stroke} strokeWidth={isHighlighted ? 1.5 : 1} />
                <text
                  x={cx} y={cy + 1}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={12} fontFamily="monospace" fontWeight={isHighlighted ? "700" : "500"}
                  fill={textFill}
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
