import { useEffect, useRef, useState } from "react";

/**
 * Shared motion language for the visualizer canvas (Phase 4).
 *
 * - SPRING     → positional / scale moves
 * - EASE_OUT   → color & opacity crossfades (150–250ms band)
 * - role/roleHex → semantic colors; `role` for static styles (CSS vars),
 *   `roleHex` for framer-motion `animate` values (vars don't interpolate).
 */

export const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;
export const EASE_OUT = { duration: 0.2, ease: "easeOut" } as const;

/** Change-flash hold; with the 120ms fade-out ≈ 400ms total. */
export const FLASH_MS = 300;

/** Semantic roles → tokens (defined in index.css). Use in static `style`. */
export const role = {
  current: "var(--signal)", // active cell / step focus
  pointer: "var(--signal)", // i, j, fast, slow …
  visited: "var(--ok)", // settled / processed
  error: "var(--bad)", // error or swap
  bookmark: "var(--mark)", // bookmarked
} as const;

/** Literal twins of `role` for motion `animate` values. */
export const roleHex = {
  current: "#FBBF24",
  pointer: "#FBBF24",
  visited: "#34D399",
  error: "#F87171",
  bookmark: "#A78BFA",
} as const;

/** Dark text used on solid semantic fills. */
export const INK = "#0A0A0B";

/** Acid change-flash ring (box-shadow), in and out. */
export const FLASH_RING = "inset 0 0 0 2px rgba(182,255,59,0.9)";
export const FLASH_RING_OFF = "inset 0 0 0 0 rgba(182,255,59,0)";
export const FLASH_TRANSITION = { duration: 0.12, ease: "easeOut" } as const;

/**
 * Indices whose key changed vs. the previous render, held ~400ms.
 *
 * Component-local memory only — no store/schema changes. A single timer
 * replaces the previous set, so scrubbing quickly retargets the flash
 * instead of piling animations. First render never flashes (no snapshot).
 */
export function useChangeFlash(keys: string[]): ReadonlySet<number> {
  const prevRef = useRef<string[] | null>(null);
  const [changed, setChanged] = useState<ReadonlySet<number>>(() => new Set<number>());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Runs after every render; only acts when keys actually differ.
  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = keys;
    if (!prev) return;
    const next = new Set<number>();
    const len = Math.max(prev.length, keys.length);
    for (let i = 0; i < len; i++) {
      if (prev[i] !== keys[i]) next.add(i);
    }
    if (next.size === 0) return;
    setChanged(next);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setChanged(new Set<number>());
    }, FLASH_MS);
  });

  useEffect(
    () => () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    },
    [],
  );

  return changed;
}
