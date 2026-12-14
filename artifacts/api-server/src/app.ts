import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { apiRateLimit } from "./lib/rateLimit";
import { db } from "@workspace/db";
import { refreshTokens, emailTokens } from "@workspace/db/schema";
import { and, isNull, sql } from "drizzle-orm";

const app: Express = express();

/**
 * CORS: allowlist from ALLOWED_ORIGINS (comma-separated). Falls back to
 * permissive only outside production (dev). Disallowed origins simply get
 * no CORS headers (browser blocks the read).
 */
const allowedOrigins = (process.env["ALLOWED_ORIGINS"] ?? "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
const isDev = process.env["NODE_ENV"] !== "production";

// trust proxy: default 1; overridable via TRUST_PROXY (number of hops).
const trustProxyRaw = process.env["TRUST_PROXY"];
const trustProxy = trustProxyRaw !== undefined && Number.isFinite(Number(trustProxyRaw)) && Number(trustProxyRaw) >= 0
  ? Number(trustProxyRaw)
  : 1;
app.set("trust proxy", trustProxy);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length > 0 ? allowedOrigins.includes(origin) : isDev) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  }),
);

app.use(
  pinoHttp({
    logger,
    autoLogging: false, // logged by the middleware below with latency + model
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

// Structured request log: id, route, status, latency, model. Never bodies/keys.
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on("finish", () => {
    req.log.info(
      {
        reqId: (req as { id?: unknown }).id,
        route: req.originalUrl.split("?")[0],
        status: res.statusCode,
        latencyMs: Date.now() - start,
        model: (res.locals as { model?: string }).model,
      },
      "request",
    );
  });
  next();
});

app.use(helmet());
app.use(cookieParser());
// Sync payloads (history + progress snapshots) exceed the default 100kb cap.
app.use("/api/sync", express.json({ limit: "2mb" }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

// JSON body-parser failures → JSON errors (413 too large / 400 invalid JSON).
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  const e = err as { type?: string; status?: number };
  if (e?.type === "entity.too.large" || e?.status === 413) {
    res.status(413).json({ error: "Request body too large (max 100kb)." });
    return;
  }
  if (err instanceof SyntaxError || e?.status === 400) {
    res.status(400).json({ error: "Invalid JSON body." });
    return;
  }
  next(err);
});

// ── Cleanup job: delete expired refresh & email tokens ─────────────────────
// Runs on startup and every 6h.
async function cleanupExpiredTokens(): Promise<void> {
  if (!process.env["DATABASE_URL"]) return; // guests-only mode: nothing to clean
  try {
    const now = new Date();
    await db
      .delete(refreshTokens)
      .where(
        and(sql`${refreshTokens.expiresAt} <= ${now}`, isNull(refreshTokens.revokedAt)),
      );
    await db.delete(emailTokens).where(sql`${emailTokens.expiresAt} <= ${now}`);
  } catch (err) {
    logger.warn({ err }, "auth token cleanup failed");
  }
}

cleanupExpiredTokens();
setInterval(cleanupExpiredTokens, 6 * 60 * 60 * 1000);

app.use("/api", apiRateLimit, router);

// Final JSON error handler: never leak Express' default HTML error pages.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  logger.error({ err }, "unhandled error");
  if (res.headersSent) return;
  res.status(500).json({ error: "Internal server error" });
});

export default app;
