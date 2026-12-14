import { type NextFunction, type Request, type Response } from "express";
import { verifyAccessToken } from "../lib/crypto";
import { db } from "@workspace/db";
import { users } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export interface AuthedRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string | null;
    emailVerified: boolean;
  };
}

/**
 * requireAuth: 401 when no valid access token is present.
 * Expects `Authorization: Bearer <token>`. Attaches `req.user`.
 */
export function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  const auth = req.headers["authorization"];
  if (!auth || !auth.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = auth.slice("Bearer ".length);
  verifyAccessToken(token)
    .then(async (payload) => {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, payload.sub))
        .limit(1);
      if (!user) {
        res.status(401).json({ error: "Unauthorized" });
        return;
      }
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
      };
      next();
    })
    .catch(() => {
      res.status(401).json({ error: "Unauthorized" });
    });
}

/**
 * optionalAuth: attaches req.user when a valid token is present, otherwise
 * continues without erroring (guest mode).
 */
export function optionalAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  const auth = req.headers["authorization"];
  if (!auth || !auth.startsWith("Bearer ")) {
    next();
    return;
  }
  const token = auth.slice("Bearer ".length);
  verifyAccessToken(token)
    .then(async (payload) => {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, payload.sub))
        .limit(1);
      if (user) {
        req.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          emailVerified: user.emailVerified,
        };
      }
      next();
    })
    .catch(() => {
      next();
    });
}
