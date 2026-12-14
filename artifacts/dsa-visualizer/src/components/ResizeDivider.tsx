import { useCallback, useEffect, useRef, useState } from "react";

/** Persisted pane size (px or %) clamped to [min, max], backed by localStorage. */
export function usePersistedSize(
  key: string,
  def: number,
  min: number,
  max: number,
): [number, (next: number) => void] {
  const clamp = useCallback((v: number) => Math.min(max, Math.max(min, v)), [min, max]);
  const [value, setValue] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem(key));
      return Number.isFinite(n) && n !== 0 ? clamp(n) : def;
    } catch {
      return def;
    }
  });
  const set = useCallback(
    (next: number) => {
      const clamped = clamp(next);
      setValue(clamped);
      try {
        localStorage.setItem(key, String(clamped));
      } catch {
        // Storage unavailable — size still applies for this session.
      }
    },
    [clamp, key],
  );
  return [value, set];
}

/**
 * Draggable vertical pane divider (like a split-screen splitter).
 * Pointer drag reports movement deltas; ArrowLeft/ArrowRight nudge by 16px;
 * double-click resets when onReset is provided.
 */
export function ResizeDivider({
  label,
  onDelta,
  onReset,
  className = "",
}: {
  label: string;
  onDelta: (dxPx: number) => void;
  onReset?: () => void;
  className?: string;
}) {
  const onDeltaRef = useRef(onDelta);
  onDeltaRef.current = onDelta;
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    let lastX = startX;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - lastX;
      lastX = ev.clientX;
      if (dx !== 0) onDeltaRef.current(dx);
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      cleanupRef.current = null;
    };
    const onUp = () => cleanup();
    cleanupRef.current = cleanup;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }, []);

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      title={`${label} — drag, arrow keys, double-click resets`}
      tabIndex={0}
      className={`group relative flex-shrink-0 flex items-center justify-center cursor-col-resize touch-none select-none outline-none ${className}`}
      style={{ width: 12 }}
      onPointerDown={onPointerDown}
      onDoubleClick={() => onReset?.()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          onDeltaRef.current(16);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          onDeltaRef.current(-16);
        } else if (e.key === "Home" && onReset) {
          e.preventDefault();
          onReset();
        }
      }}
    >
      <span
        className="block w-px h-full transition-colors group-hover:bg-acid group-focus-visible:bg-acid"
        style={{ background: "var(--line)" }}
      />
      <span
        className="absolute flex flex-col gap-[3px] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none"
        aria-hidden="true"
      >
        <span className="w-1 h-1 rounded-full" style={{ background: "var(--acid)" }} />
        <span className="w-1 h-1 rounded-full" style={{ background: "var(--acid)" }} />
        <span className="w-1 h-1 rounded-full" style={{ background: "var(--acid)" }} />
      </span>
    </div>
  );
}
