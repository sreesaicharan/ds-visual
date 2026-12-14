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
  current: "var(--role-current)", // active cell / step focus
  pointer: "var(--role-current)", // i, j, fast, slow …
  visited: "var(--role-visited)", // settled / processed
  error: "var(--role-error)", // error or swap
  bookmark: "var(--role-bookmark)", // bookmarked
} as const;

/**
 * Resolve a CSS custom property to its current computed value.
 * framer-motion `animate` targets need concrete colours (vars don't
 * interpolate), so we read the token at render time instead of hardcoding.
 */
function token(name: string): string {
  const cached = TOKEN_CACHE.get(name);
  if (cached !== undefined) return cached;
  if (typeof document === "undefined") return "";
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  TOKEN_CACHE.set(name, value);
  return value;
}

const TOKEN_CACHE = new Map<string, string>();

if (typeof document !== "undefined") {
  const flush = () => TOKEN_CACHE.clear();
  window.addEventListener("dsa-trace-theme", flush);
  new MutationObserver(flush).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
}

/** `#rrggbb` → `rgba(r, g, b, a)`; passes through anything else. */
function withAlpha(color: string, alpha: number): string {
  const hex = color.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return color;
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/**
 * Literal twins of `role` for motion `animate` values. Each member is a
 * getter so the colour is read from the active theme on every access —
 * switching themes updates the next frame without a rebuild.
 */
export const roleHex = {
  get current() {
    return token("--role-current");
  },
  get pointer() {
    return token("--role-current");
  },
  get visited() {
    return token("--role-visited");
  },
  get error() {
    return token("--role-error");
  },
  get bookmark() {
    return token("--role-bookmark");
  },
} as const;

/** Dark (or light, in the light theme) text used on solid semantic fills. */
export function ink(): string {
  return token("--role-ink");
}

/**
 * A theme token rendered at a given alpha (0–1) as a concrete `rgba(...)`.
 *
 * Unlike `var(--x)` this is a real colour string, so framer-motion can
 * interpolate it in `animate` targets. Token reads are cached and flushed
 * whenever the theme changes, so per-cell calls stay cheap.
 */
export function tint(tokenName: string, alpha: number): string {
  return withAlpha(token(tokenName), alpha);
}

/** Acid change-flash ring (box-shadow), in and out. */
export function flashRing(): string {
  return `inset 0 0 0 2px ${withAlpha(token("--acid"), 0.9)}`;
}
export function flashRingOff(): string {
  return `inset 0 0 0 0 ${withAlpha(token("--acid"), 0)}`;
}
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
