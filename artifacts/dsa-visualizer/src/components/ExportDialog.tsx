import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Download, Loader2 } from "lucide-react";
import html2canvas from "html2canvas";
import type { GifWorkerMessage } from "../lib/gifWorker";

export type ExportFormat = "gif" | "webm";

export interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Element to capture. `includeCaption` widens the shot to canvas + caption. */
  getTarget: (includeCaption: boolean) => HTMLElement | null;
  /** Jump to a step index and resolve once the frame has painted. */
  goToStep: (index: number) => Promise<void>;
  totalSteps: number;
  /** Base title used for the download filename. */
  title: string;
  /** Notifies the host so it can freeze framer-motion + disable controls. */
  onExportingChange?: (exporting: boolean) => void;
  /** Called once export finishes or is cancelled (restore playback state). */
  onFinished?: () => void;
}

const STEP_SECONDS = [0.5, 1, 2] as const;
const WIDTHS = [640, 960] as const;
/** Hard cap — longer runs are sampled evenly across the step range. */
const MAX_FRAMES = 60;

function sampleSteps(total: number, cap: number): number[] {
  if (total <= cap) return Array.from({ length: total }, (_, i) => i);
  const out: number[] = [];
  for (let i = 0; i < cap; i++) out.push(Math.round((i * (total - 1)) / (cap - 1)));
  return Array.from(new Set(out));
}

function slug(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "trace"
  );
}

/** Best-supported WebM mime type, or null when recording is unavailable. */
function webmMime(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch {
      /* ignore */
    }
  }
  return null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function nextPaint(): Promise<void> {
  await new Promise<void>((r) => requestAnimationFrame(() => r()));
  await new Promise<void>((r) => requestAnimationFrame(() => r()));
}

/**
 * Phase 13 §5 — GIF/WebM export.
 *
 * Captures up to `MAX_FRAMES` evenly-sampled steps with html2canvas, draws a
 * `dsa.trace` watermark, then either encodes a GIF in a Web Worker or records
 * a WebM with MediaRecorder on a detached (offscreen) canvas.
 */
export function ExportDialog({
  open,
  onOpenChange,
  getTarget,
  goToStep,
  totalSteps,
  title,
  onExportingChange,
  onFinished,
}: ExportDialogProps) {
  const [format, setFormat] = useState<ExportFormat>("gif");
  const [secondsPerStep, setSecondsPerStep] = useState<number>(1);
  const [width, setWidth] = useState<number>(640);
  const [includeCaption, setIncludeCaption] = useState(true);

  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cancelRef = useRef(false);
  const prevUrlRef = useRef<string | null>(null);

  const mime = useMemo(() => webmMime(), []);
  const webmAvailable = mime !== null;
  const effectiveFormat: ExportFormat = format === "webm" && !webmAvailable ? "gif" : format;

  // Reset when the dialog opens.
  useEffect(() => {
    if (!open) return;
    setPhase("idle");
    setProgress(0);
    setError(null);
    cancelRef.current = false;
    if (prevUrlRef.current) {
      URL.revokeObjectURL(prevUrlRef.current);
      prevUrlRef.current = null;
    }
    setResultUrl(null);
  }, [open]);

  // Revoke the blob URL on unmount.
  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  const captureFrame = useCallback(
    async (target: HTMLElement, outWidth: number): Promise<HTMLCanvasElement> => {
      // Never capture mid-fade — bounded so export can't hang.
      const t0 = performance.now();
      while (performance.now() - t0 < 1200) {
        if (parseFloat(getComputedStyle(target).opacity) >= 0.99) break;
        await sleep(50);
      }
      // Read theme tokens instead of hardcoding the backdrop colour.
      const style = getComputedStyle(target);
      const bg = style.getPropertyValue("--ink").trim() || style.backgroundColor;
      const source = await html2canvas(target, { backgroundColor: bg, scale: 2, logging: false });

      const out = document.createElement("canvas");
      const outHeight = Math.max(1, Math.round((source.height / source.width) * outWidth));
      out.width = outWidth;
      out.height = outHeight;
      const ctx = out.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D context unavailable");
      ctx.drawImage(source, 0, 0, outWidth, outHeight);

      // `dsa.trace` watermark, bottom-right, using the theme's dim colour.
      const dim = style.getPropertyValue("--dim").trim() || style.color;
      ctx.save();
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = dim;
      ctx.font = `600 ${Math.max(11, Math.round(outWidth / 58))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText("dsa.trace", outWidth - 10, outHeight - 8);
      ctx.restore();
      return out;
    },
    [],
  );

  const runExport = useCallback(async () => {
    if (phase === "running") return;
    cancelRef.current = false;
    setPhase("running");
    setProgress(0);
    setError(null);
    onExportingChange?.(true);

    const indices = sampleSteps(totalSteps, MAX_FRAMES);
    const delayMs = Math.round(secondsPerStep * 1000);
    let url: string | null = null;

    try {
      if (effectiveFormat === "gif") {
        url = await exportGif();
      } else {
        url = await exportWebm();
      }
      if (cancelRef.current || !url) {
        if (url) URL.revokeObjectURL(url);
        setPhase("idle");
        setProgress(0);
        return;
      }
      prevUrlRef.current = url;
      setResultUrl(url);
      setProgress(1);
      setPhase("done");
    } catch (err) {
      if (!cancelRef.current) {
        setError(err instanceof Error ? err.message : String(err));
      }
      setPhase("idle");
      setProgress(0);
    } finally {
      onExportingChange?.(false);
      onFinished?.();
    }

    async function exportGif(): Promise<string | null> {
      const worker = new Worker(new URL("../lib/gifWorker.ts", import.meta.url), {
        type: "module",
      });
      try {
        const done = new Promise<{ buffer?: ArrayBuffer; error?: string }>((resolve, reject) => {
          worker.onmessage = (e) => {
            const data = e.data as { type: string; buffer?: ArrayBuffer; message?: string };
            if (data.type === "done") resolve({ buffer: data.buffer });
            else if (data.type === "error") reject(new Error(data.message ?? "GIF encode failed"));
          };
          worker.onerror = (e) => reject(new Error(e.message || "GIF worker failed"));
        });

        for (let i = 0; i < indices.length; i++) {
          if (cancelRef.current) return null;
          await goToStep(indices[i]);
          await nextPaint();
          const target = getTarget(includeCaption);
          if (!target) throw new Error("Nothing to capture");
          const canvas = await captureFrame(target, width);
          const ctx = canvas.getContext("2d");
          if (!ctx) throw new Error("Canvas 2D context unavailable");
          const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const buffer = data.buffer.slice(
            data.byteOffset,
            data.byteOffset + data.byteLength,
          ) as ArrayBuffer;
          const msg: GifWorkerMessage = {
            type: "frame",
            buffer,
            width: canvas.width,
            height: canvas.height,
            // Final frame lingers 2× so the trace lands on the result.
            delay: i === indices.length - 1 ? delayMs * 2 : delayMs,
          };
          worker.postMessage(msg, [buffer]);
          setProgress((i + 1) / indices.length);
        }
        if (cancelRef.current) return null;
        const msg: GifWorkerMessage = { type: "finish" };
        worker.postMessage(msg);
        const res = await done;
        if (!res.buffer) throw new Error(res.error ?? "GIF encode produced no data");
        return URL.createObjectURL(new Blob([res.buffer], { type: "image/gif" }));
      } finally {
        worker.terminate();
      }
    }

    async function exportWebm(): Promise<string | null> {
      if (!mime) throw new Error("WebM recording is not supported in this browser");
      const indices2 = indices;
      const first = await (async () => {
        await goToStep(indices2[0]);
        await nextPaint();
        const t = getTarget(includeCaption);
        if (!t) throw new Error("Nothing to capture");
        return captureFrame(t, width);
      })();
      if (cancelRef.current) return null;

      // Detached (offscreen) canvas — never painted to the document.
      const rec = document.createElement("canvas");
      rec.width = first.width;
      rec.height = first.height;
      const recCtx = rec.getContext("2d");
      if (!recCtx) throw new Error("Canvas 2D context unavailable");

      const fps = Math.max(1, Math.round(1000 / delayMs));
      const stream = rec.captureStream(fps);
      const recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 6_000_000,
      });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const stopped = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });
      recorder.start();

      try {
        for (let i = 0; i < indices2.length; i++) {
          if (cancelRef.current) break;
          let canvas: HTMLCanvasElement;
          if (i === 0) {
            canvas = first;
          } else {
            await goToStep(indices2[i]);
            await nextPaint();
            const target = getTarget(includeCaption);
            if (!target) throw new Error("Nothing to capture");
            canvas = await captureFrame(target, width);
          }
          recCtx.drawImage(canvas, 0, 0);
          setProgress((i + 1) / indices2.length);
          // MediaRecorder stamps in wall-clock time, so hold each frame.
          await sleep(delayMs);
        }
      } finally {
        if (recorder.state !== "inactive") recorder.stop();
        stream.getTracks().forEach((t) => t.stop());
        await stopped;
      }
      if (cancelRef.current || chunks.length === 0) return null;
      return URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
    }
  }, [
    phase,
    secondsPerStep,
    width,
    effectiveFormat,
    mime,
    totalSteps,
    goToStep,
    getTarget,
    captureFrame,
    onExportingChange,
    onFinished,
  ]);

  const cancel = useCallback(() => {
    cancelRef.current = true;
    setPhase("idle");
    setProgress(0);
    onExportingChange?.(false);
    onFinished?.();
  }, [onExportingChange, onFinished]);

  const filename = `dsa-trace-${slug(title)}.${effectiveFormat}`;

  const download = useCallback(() => {
    if (!resultUrl) return;
    const a = document.createElement("a");
    a.href = resultUrl;
    a.download = filename;
    a.click();
  }, [resultUrl, filename]);

  const close = useCallback(() => {
    if (phase === "running") cancel();
    onOpenChange(false);
  }, [phase, cancel, onOpenChange]);

  const labelCls = "font-mono text-[10px] uppercase tracking-widest mb-1.5 block";
  const chipCls = "font-mono text-xs border px-3 py-1.5 rounded-lg transition-colors";

  return (
    <Dialog.Root open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-[70]"
          style={{ background: "var(--scrim)" }}
        />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[71] w-[92vw] max-w-[520px] -translate-x-1/2 -translate-y-1/2 border border-line rounded-xl p-4 sm:p-5 shadow-2xl focus:outline-none"
          style={{ background: "var(--surface)", color: "var(--fg)" }}
          aria-describedby="export-desc"
        >
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <Dialog.Title className="font-mono text-sm font-bold" style={{ color: "var(--fg)" }}>
                export animation
              </Dialog.Title>
              <Dialog.Description id="export-desc" className="font-mono text-[11px] mt-1" style={{ color: "var(--dim)" }}>
                {Math.min(totalSteps, MAX_FRAMES)} of {totalSteps} steps
                {totalSteps > MAX_FRAMES ? " (sampled evenly)" : ""}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                aria-label="Close export dialog"
                className="p-1.5 border border-line rounded-lg transition-colors hover:bg-elevated"
                style={{ color: "var(--dim)" }}
              >
                <X size={14} />
              </button>
            </Dialog.Close>
          </div>

          {phase !== "done" && (
            <div className="flex flex-col gap-4">
              {/* Format */}
              <div>
                <span className={labelCls} style={{ color: "var(--dim)" }}>format</span>
                <div className="flex gap-2">
                  {(["gif", "webm"] as const)
                    .filter((f) => f === "gif" || webmAvailable)
                    .map((f) => (
                      <button
                        key={f}
                        type="button"
                        disabled={phase === "running"}
                        onClick={() => setFormat(f)}
                        aria-pressed={effectiveFormat === f}
                        className={chipCls}
                        style={{
                          background: effectiveFormat === f ? "var(--acid)" : "transparent",
                          borderColor: effectiveFormat === f ? "var(--acid)" : "var(--line)",
                          color: effectiveFormat === f ? "var(--ink)" : "var(--dim)",
                          fontWeight: effectiveFormat === f ? 700 : 400,
                        }}
                      >
                        {f.toUpperCase()}
                      </button>
                    ))}
                  {!webmAvailable && (
                    <span className="font-mono text-[11px] self-center" style={{ color: "var(--dim)" }}>
                      WebM unavailable in this browser
                    </span>
                  )}
                </div>
              </div>

              {/* Seconds per step */}
              <div>
                <span className={labelCls} style={{ color: "var(--dim)" }}>seconds per step</span>
                <div className="flex gap-2">
                  {STEP_SECONDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={phase === "running"}
                      onClick={() => setSecondsPerStep(s)}
                      aria-pressed={secondsPerStep === s}
                      className={chipCls}
                      style={{
                        background: secondsPerStep === s ? "var(--acid)" : "transparent",
                        borderColor: secondsPerStep === s ? "var(--acid)" : "var(--line)",
                        color: secondsPerStep === s ? "var(--ink)" : "var(--dim)",
                        fontWeight: secondsPerStep === s ? 700 : 400,
                      }}
                    >
                      {s}s
                    </button>
                  ))}
                </div>
              </div>

              {/* Width */}
              <div>
                <span className={labelCls} style={{ color: "var(--dim)" }}>width</span>
                <div className="flex gap-2">
                  {WIDTHS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      disabled={phase === "running"}
                      onClick={() => setWidth(w)}
                      aria-pressed={width === w}
                      className={chipCls}
                      style={{
                        background: width === w ? "var(--acid)" : "transparent",
                        borderColor: width === w ? "var(--acid)" : "var(--line)",
                        color: width === w ? "var(--ink)" : "var(--dim)",
                        fontWeight: width === w ? 700 : 400,
                      }}
                    >
                      {w}px
                    </button>
                  ))}
                </div>
              </div>

              {/* Include caption */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCaption}
                  disabled={phase === "running"}
                  onChange={(e) => setIncludeCaption(e.target.checked)}
                  className="accent-[var(--acid)]"
                />
                <span className="font-mono text-xs" style={{ color: "var(--fg)" }}>
                  include caption
                </span>
              </label>

              {error && (
                <p className="font-mono text-xs border border-line rounded-lg px-3 py-2" style={{ color: "var(--bad)", borderColor: "var(--bad)" }}>
                  {error}
                </p>
              )}

              {/* Progress / actions */}
              {phase === "running" ? (
                <div className="flex flex-col gap-2">
                  <div
                    className="h-1.5 rounded-full overflow-hidden"
                    style={{ background: "var(--line)" }}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress * 100)}
                    aria-label="Export progress"
                  >
                    <div
                      className="h-full transition-[width] duration-200"
                      style={{ width: `${Math.round(progress * 100)}%`, background: "var(--acid)" }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px]" style={{ color: "var(--dim)" }}>
                      capturing {Math.round(progress * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={cancel}
                      className={chipCls}
                      style={{ color: "var(--dim)", borderColor: "var(--line)" }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void runExport()}
                  className="flex items-center justify-center gap-2 font-mono text-xs font-bold border px-3 py-2.5 rounded-lg transition-colors"
                  style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
                >
                  <Loader2 size={13} className="animate-spin" style={{ display: "none" }} />
                  <Download size={13} />
                  export {effectiveFormat.toUpperCase()}
                </button>
              )}
            </div>
          )}

          {phase === "done" && resultUrl && (
            <div className="flex flex-col gap-3">
              <div
                className="border border-line rounded-lg overflow-hidden flex items-center justify-center p-2"
                style={{ background: "var(--ink)", minHeight: 160 }}
              >
                {effectiveFormat === "gif" ? (
                  <img src={resultUrl} alt="Export preview" className="max-h-56 object-contain" />
                ) : (
                  <video src={resultUrl} controls className="max-h-56 w-full" />
                )}
              </div>
              <p className="font-mono text-[11px]" style={{ color: "var(--dim)" }}>
                {filename}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={download}
                  className="flex-1 flex items-center justify-center gap-2 font-mono text-xs font-bold border px-3 py-2.5 rounded-lg transition-colors"
                  style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
                >
                  <Download size={13} />
                  download
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase("idle");
                    setProgress(0);
                    setResultUrl(null);
                    if (prevUrlRef.current) {
                      URL.revokeObjectURL(prevUrlRef.current);
                      prevUrlRef.current = null;
                    }
                  }}
                  className={chipCls}
                  style={{ color: "var(--dim)", borderColor: "var(--line)" }}
                >
                  again
                </button>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className={chipCls}
                    style={{ color: "var(--dim)", borderColor: "var(--line)" }}
                  >
                    done
                  </button>
                </Dialog.Close>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
