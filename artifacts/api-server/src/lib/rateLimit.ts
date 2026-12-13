import type { RequestHandler } from "express";

/**
 * In-memory fixed-window rate limiter, per IP.
 * - analyze bucket: 10/min (override: ANALYZE_RATE_PER_MIN)
 * - default bucket: 30/min (override: API_RATE_PER_MIN)
 * Exceeded → 429 JSON `{ error: "rate_limited", retryAfter }` + Retry-After header (seconds).
 */

const WINDOW_MS = 60_000;

function limitFromEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

const LIMITS = {
  analyze: limitFromEnv("ANALYZE_RATE_PER_MIN", 10),
  default: limitFromEnv("API_RATE_PER_MIN", 30),
} as const;

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

function sweep(now: number): void {
  if (buckets.size < 5000) return;
  for (const [k, b] of buckets) {
    if (b.resetAt <= now) buckets.delete(k);
  }
}

export const apiRateLimit: RequestHandler = (req, res, next) => {
  const isAnalyze =
    req.path === "/analyze" || req.path.startsWith("/analyze/") || req.path === "/analyze-alt";
  const limit = isAnalyze ? LIMITS.analyze : LIMITS.default;
  const key = `${isAnalyze ? "analyze" : "default"}:${req.ip ?? req.socket.remoteAddress ?? "unknown"}`;
  const now = Date.now();

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, bucket);
  }
  bucket.count += 1;

  if (bucket.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.set("Retry-After", String(retryAfter));
    res.status(429).json({ error: "rate_limited", retryAfter });
    return;
  }

  sweep(now);
  next();
};
