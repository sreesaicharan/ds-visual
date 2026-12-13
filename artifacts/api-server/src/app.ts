import express, { type Express, type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { apiRateLimit } from "./lib/rateLimit";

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

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length > 0 ? allowedOrigins.includes(origin) : isDev) {
        return callback(null, true);
      }
      return callback(null, false);
    },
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

app.use("/api", apiRateLimit, router);

export default app;
