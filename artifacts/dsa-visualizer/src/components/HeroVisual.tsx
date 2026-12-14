import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { EASE_OUT, SPRING, tint } from "../lib/motion";

/**
 * Hero visual: the TRACE wordmark waves over a cycling tour of pure-shape
 * data-structure animations — array scan, linked-list traversal, graph BFS
 * wave, tree level wave. No numbers, no captions; the motion is the message.
 * Palette: acid (primary), signal amber (secondary), brute blue (tertiary).
 * Static frame when prefers-reduced-motion is set.
 */

const SCENE_MS = 3800;
const LETTERS = ["T", "R", "A", "C", "E"] as const;

/** Small ticker that advances 0..max-1 then holds, looping while mounted. */
function useTicker(max: number, stepMs: number, active: boolean): number {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!active) return;
    setIdx(0);
    const id = window.setInterval(() => setIdx((v) => (v + 1) % max), stepMs);
    return () => window.clearInterval(id);
  }, [active, max, stepMs]);
  return idx;
}

/* ── Array scene: a window sweeps left → right, visited cells settle ────── */
function ArrayScene({ staticFrame }: { staticFrame: boolean }) {
  const N = 7;
  const idx = useTicker(N, 300, !staticFrame);
  const active = staticFrame ? 3 : idx;
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3">
      {/* pointer */}
      <div className="relative h-3" style={{ width: N * 42 - 8 }}>
        <motion.div
          className="absolute top-0"
          initial={false}
          animate={{ x: active * 42 + 12, rotate: 45 }}
          transition={SPRING}
          style={{
            width: 10,
            height: 10,
            background: "var(--acid)",
            borderRadius: 2,
            boxShadow: `0 0 10px ${tint("--acid", 0.7)}`,
          }}
        />
      </div>
      <div className="flex" style={{ gap: 8 }}>
        {Array.from({ length: N }, (_, i) => {
          const isActive = i === active;
          const visited = i < active;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: isActive ? 1.14 : 1,
                backgroundColor: isActive
                  ? tint("--acid", 1)
                  : visited
                    ? tint("--signal", 0.2)
                    : tint("--fg", 0.05),
                borderColor: isActive
                  ? tint("--acid", 1)
                  : visited
                    ? tint("--signal", 0.7)
                    : tint("--fg", 0.14),
              }}
              transition={{ ...SPRING, delay: i * 0.05 }}
              className="border flex items-center justify-center"
              style={{ width: 34, height: 34, borderRadius: 10 }}
            >
              <motion.span
                animate={{ scale: isActive ? 1 : 0.6, opacity: isActive ? 1 : 0.25 }}
                transition={SPRING}
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: isActive ? "var(--acid-text)" : visited ? "var(--signal)" : "var(--dim)",
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Linked list scene: pulse travels node → node along the chain ──────── */
function ListScene({ staticFrame }: { staticFrame: boolean }) {
  const N = 5;
  const idx = useTicker(N, 440, !staticFrame);
  const active = staticFrame ? 2 : idx;
  return (
    <div className="flex items-center justify-center h-full px-2">
      {Array.from({ length: N }, (_, i) => {
        const isActive = i === active;
        const visited = i < active;
        return (
          <div key={i} className="flex items-center">
            {i > 0 && (
              <div className="flex items-center mx-0.5 flex-shrink-0" aria-hidden="true">
                <motion.div
                  className="h-[2px] w-3"
                  animate={{
                    backgroundColor: visited || isActive ? tint("--brute", 0.9) : tint("--fg", 0.18),
                  }}
                  transition={EASE_OUT}
                  style={{ borderRadius: 999 }}
                />
                <ChevronRight
                  size={12}
                  style={{ color: visited || isActive ? "var(--brute)" : tint("--dim", 0.7), marginLeft: -3 }}
                />
              </div>
            )}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{
                opacity: 1,
                scale: isActive ? 1.15 : 1,
                backgroundColor: isActive
                  ? tint("--acid", 1)
                  : visited
                    ? tint("--brute", 0.25)
                    : tint("--fg", 0.05),
                borderColor: isActive
                  ? tint("--acid", 1)
                  : visited
                    ? tint("--brute", 0.8)
                    : tint("--fg", 0.16),
              }}
              transition={{ ...SPRING, delay: i * 0.06 }}
              className="relative flex items-center justify-center flex-shrink-0"
              style={{ width: 38, height: 38, borderRadius: 999, border: "1.5px solid" }}
            >
              {isActive && !staticFrame && (
                <motion.span
                  className="absolute inset-0 border-full pointer-events-none"
                  style={{ border: `2px solid ${tint("--acid", 0.8)}`, borderRadius: 999 }}
                  animate={{ scale: [1, 1.55], opacity: [0.8, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <motion.span
                animate={{ scale: isActive ? 1 : 0.55, opacity: isActive ? 1 : 0.3 }}
                transition={SPRING}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  background: isActive ? "var(--acid-text)" : visited ? "var(--brute)" : "var(--dim)",
                }}
              />
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Graph scene: BFS wave radiates from the source node ────────────────── */
const GRAPH_NODES = [
  { x: 50, y: 16, tier: 0 }, // source (top center)
  { x: 14, y: 38, tier: 1 },
  { x: 86, y: 38, tier: 1 },
  { x: 24, y: 78, tier: 2 },
  { x: 76, y: 78, tier: 2 },
  { x: 50, y: 88, tier: 2 },
];
const GRAPH_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 5], [1, 3], [2, 4], [1, 5], [2, 5], [3, 5], [4, 5],
];

function GraphScene({ staticFrame }: { staticFrame: boolean }) {
  const wave = useTicker(3, 780, !staticFrame);
  const step = staticFrame ? 1 : wave;
  const tierColor = (tier: number) =>
    tier === 0 ? "var(--acid)" : tier === 1 ? "var(--brute)" : "var(--signal)";
  return (
    <div className="relative h-full w-full">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {GRAPH_EDGES.map(([a, b], i) => {
          const lit =
            GRAPH_NODES[a].tier <= step &&
            GRAPH_NODES[b].tier <= step &&
            Math.abs(GRAPH_NODES[a].tier - GRAPH_NODES[b].tier) <= 1;
          return (
            <motion.line
              key={i}
              x1={GRAPH_NODES[a].x}
              y1={GRAPH_NODES[a].y}
              x2={GRAPH_NODES[b].x}
              y2={GRAPH_NODES[b].y}
              initial={false}
              animate={{
                stroke: lit ? tierColor(Math.max(GRAPH_NODES[a].tier, GRAPH_NODES[b].tier)) : tint("--fg", 0.14),
                strokeWidth: lit ? 0.9 : 0.5,
                opacity: lit ? 0.95 : 0.6,
              }}
              transition={EASE_OUT}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {GRAPH_NODES.map((node, i) => {
        const lit = node.tier <= step;
        return (
          <motion.div
            key={i}
            className="absolute flex items-center justify-center"
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              width: 26,
              height: 26,
              marginLeft: -13,
              marginTop: -13,
              borderRadius: 999,
              border: `2px solid ${lit ? tierColor(node.tier) : tint("--fg", 0.2)}`,
              background: lit ? tint(node.tier === 0 ? "--acid" : node.tier === 1 ? "--brute" : "--signal", node.tier === 0 ? 1 : 0.3) : tint("--fg", 0.05),
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: lit && node.tier === step ? 1.18 : 1 }}
            transition={{ ...SPRING, delay: i * 0.05 }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                background: lit && node.tier === 0 ? "var(--acid-text)" : lit ? tierColor(node.tier) : "var(--dim)",
              }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}

/* ── Tree scene: level-order wave sinks down the tree ───────────────────── */
const TREE_LEVELS: number[][] = [
  [50],
  [28, 72],
  [14, 36, 64, 86],
];
const TREE_EDGES: Array<[number, number, number, number]> = [
  // x1,y1 -> x2,y2 in % of the stage
  [50, 14, 28, 38],
  [50, 14, 72, 38],
  [28, 38, 14, 62],
  [28, 38, 36, 62],
  [72, 38, 64, 62],
  [72, 38, 86, 62],
];

function TreeScene({ staticFrame }: { staticFrame: boolean }) {
  const wave = useTicker(3, 820, !staticFrame);
  const step = staticFrame ? 1 : wave;
  const levelColor = (level: number) =>
    level === 0 ? "var(--acid)" : level === 1 ? "var(--brute)" : "var(--signal)";
  const levelVar = (level: number) => (level === 0 ? "--acid" : level === 1 ? "--brute" : "--signal");
  return (
    <div className="relative h-full w-full">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {TREE_EDGES.map(([x1, y1, x2, y2], i) => {
          const edgeLevel = y1 < 20 ? 0 : 1;
          const lit = step >= edgeLevel + 1;
          return (
            <motion.line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              initial={false}
              animate={{
                stroke: lit ? levelColor(edgeLevel + 1) : tint("--fg", 0.14),
                strokeWidth: lit ? 0.9 : 0.5,
                opacity: lit ? 0.9 : 0.6,
              }}
              transition={EASE_OUT}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {TREE_LEVELS.flatMap((xs, level) =>
        xs.map((x, xi) => {
          const y = [14, 38, 62][level];
          const lit = level <= step;
          const isWaveFront = level === step;
          return (
            <motion.div
              key={`${level}-${xi}`}
              className="absolute flex items-center justify-center"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: 28,
                height: 28,
                marginLeft: -14,
                marginTop: -14,
                borderRadius: 999,
                border: `2px solid ${lit ? levelColor(level) : tint("--fg", 0.2)}`,
                background: lit ? tint(levelVar(level), level === 0 ? 1 : 0.3) : tint("--fg", 0.05),
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: isWaveFront ? 1.2 : 1 }}
              transition={{ ...SPRING, delay: (level * 2 + xi) * 0.05 }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: lit && level === 0 ? "var(--acid-text)" : lit ? levelColor(level) : "var(--dim)",
                }}
              />
            </motion.div>
          );
        }),
      )}
    </div>
  );
}

export function HeroVisual() {
  const prefersReduced = useReducedMotion();
  const [scene, setScene] = useState(0);

  useEffect(() => {
    if (prefersReduced) return;
    const id = window.setInterval(() => setScene((v) => (v + 1) % 4), SCENE_MS);
    return () => window.clearInterval(id);
  }, [prefersReduced]);

  const scenes = [
    <ArrayScene key="array" staticFrame={!!prefersReduced} />,
    <ListScene key="list" staticFrame={!!prefersReduced} />,
    <GraphScene key="graph" staticFrame={!!prefersReduced} />,
    <TreeScene key="tree" staticFrame={!!prefersReduced} />,
  ];

  return (
    <div className="flex-shrink-0 select-none" aria-hidden="true" style={{ width: 288 }}>
      {/* TRACE wordmark — a light wave endlessly rolls across the letters */}
      <div className="flex items-center justify-center gap-2 mb-4">
        {LETTERS.map((letter, i) => (
          <motion.span
            key={letter}
            className="w-9 h-9 flex items-center justify-center font-mono text-base font-extrabold border"
            style={{ borderRadius: 10, borderColor: tint("--fg", 0.14) }}
            animate={
              prefersReduced
                ? { backgroundColor: tint("--fg", 0), color: tint("--fg", 1), y: 0 }
                : {
                    y: [0, -5, 0],
                    backgroundColor: [tint("--fg", 0), tint("--acid", 1), tint("--fg", 0)],
                    color: [tint("--dim", 1), tint("--acid-text", 1), tint("--dim", 1)],
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 2.4, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }
            }
          >
            {letter}
          </motion.span>
        ))}
      </div>

      {/* Data-structure stage (fixed height — scenes morph, layout never jumps) */}
      <div className="relative overflow-hidden" style={{ height: 150 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            className="absolute inset-0"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={EASE_OUT}
          >
            {scenes[prefersReduced ? 2 : scene]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Scene progress ticks (shapes only, no numbers) */}
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            initial={false}
            animate={{
              width: !prefersReduced && i === scene ? 18 : 6,
              backgroundColor:
                prefersReduced || i === scene ? tint("--acid", 1) : tint("--fg", 0.18),
            }}
            transition={SPRING}
            className="block h-[5px]"
            style={{ borderRadius: 999 }}
          />
        ))}
      </div>
    </div>
  );
}
