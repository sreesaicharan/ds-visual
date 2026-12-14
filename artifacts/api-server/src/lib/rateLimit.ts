import type { RequestHandler, Response } from "express";

/**
 * In-memory fixed-window rate limiter, per IP.
 * - /api/analyze and /api/analyze-alt: 10/min (override: ANALYZE_RATE_PER_MIN)
 * - /api/explain-step, /api/step-chat, /api/extract-problem: 30/min (override: EXTRACT_RATE_PER_MIN)
 * - global cap of 60 analyze requests/min across the analyze family
 * Exceeded -> 429 JSON `{ error: "rate_limited", retryAfter }` + Retry-After header (seconds).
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
  extract: limitFromEnv("EXTRACT_RATE_PER_MIN", 30),
  analyzeFamilyGlobal: limitFromEnv("GLOBAL_ANALYZE_RATE_PER_MIN", 60),
  sync: limitFromEnv("SYNC_RATE_PER_MIN", 60),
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

function ipKey(req: { ip?: string; socket: { remoteAddress?: string } }): string {
  return req.ip ?? req.socket.remoteAddress ?? "unknown";
}

function checkLimit(bucketKey: string, limit: number, res: Response): boolean {
  const now = Date.now();
  let bucket = buckets.get(bucketKey);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(bucketKey, bucket);
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    res.set("Retry-After", String(retryAfter));
    res.status(429).json({ error: "rate_limited", retryAfter });
    return true;
  }
  return false;
}

export const apiRateLimit: RequestHandler = (req, res, next) => {
  // The limiter is mounted under "/api", so strip that prefix to get the
  // route path (e.g. "/api/analyze" -> "/analyze").
  const path = req.path.replace(/^\/api/, "");
  const isAnalyze =
    path === "/analyze" || path.startsWith("/analyze/") || path === "/analyze-alt";
  const isExtract =
    path === "/explain-step" || path === "/step-chat" || path === "/extract-problem" || path === "/hint";
  const isAnalyzeFamily = isAnalyze || isExtract;

  // Global cap of 60 analyze requests/min across the whole analyze family.
  if (isAnalyzeFamily) {
    const key = `analyze-global:${ipKey(req)}`;
    if (checkLimit(key, LIMITS.analyzeFamilyGlobal, res)) return;
  }
  // Per-endpoint limits.
  if (isAnalyze) {
    const key = `analyze:${ipKey(req)}`;
    if (checkLimit(key, LIMITS.analyze, res)) return;
  } else if (isExtract) {
    const key = `extract:${ipKey(req)}`;
    if (checkLimit(key, LIMITS.extract, res)) return;
  } else if (path === "/sync" || path.startsWith("/sync/")) {
    const key = `sync:${ipKey(req)}`;
    if (checkLimit(key, LIMITS.sync, res)) return;
  }
  sweep(Date.now());
  next();
};
