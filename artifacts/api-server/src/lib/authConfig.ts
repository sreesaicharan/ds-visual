import type { NextFunction, Request, Response } from "express";

/**
 * Accounts require both a database and a JWT secret. The API server must
 * still boot (analyze etc.) when they are absent, so auth/sync routes
 * fail soft with a clear 503 instead of crashing on the first DB query.
 */
export function authConfigured(): boolean {
  const secret = process.env["JWT_SECRET"];
  return Boolean(process.env["DATABASE_URL"]) && Boolean(secret) && (secret?.length ?? 0) >= 32;
}

export function requireAuthConfig(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!authConfigured()) {
    res.status(503).json({
      error: "Accounts are not configured on this server yet (DATABASE_URL / JWT_SECRET missing).",
    });
    return;
  }
  next();
}
