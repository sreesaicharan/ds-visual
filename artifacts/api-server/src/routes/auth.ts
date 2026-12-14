import { Router, type Request, type Response } from "express";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "@workspace/db";
import { users, refreshTokens, emailTokens, userStats } from "@workspace/db/schema";
import { eq, and, isNull, ne } from "drizzle-orm";
import { requireAuthConfig } from "../lib/authConfig";
import { sendPasswordResetEmail } from "../lib/mailer";
import {
  hashPassword,
  verifyPassword,
  dummyScrypt,
  signAccessToken,
  verifyAccessToken,
  createRefreshToken,
  ACCESS_TTL_SECONDS,
} from "../lib/crypto";
import { requireAuth, optionalAuth, type AuthedRequest } from "../middlewares/auth";

const router = Router();

const isProduction = process.env.NODE_ENV === "production";

// ── Validation schemas ─────────────────────────────────────────────────────
const signupSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  name: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

// ── Auth rate limiting (in-memory) ─────────────────────────────────────────
// login/signup: 10 per 15 min per IP
// failed logins: 5 per 15 min per email
const IP_WINDOW_MS = 15 * 60 * 1000;
const IP_LIMIT = 10;
const EMAIL_WINDOW_MS = 15 * 60 * 1000;
const EMAIL_FAIL_LIMIT = 5;

interface Bucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, Bucket>();
const emailFailBuckets = new Map<string, Bucket>();

function sweep(map: Map<string, Bucket>, now: number): void {
  if (map.size < 5000) return;
  for (const [k, b] of map) {
    if (b.resetAt <= now) map.delete(k);
  }
}

function ipRateLimit(req: Request, res: Response): boolean {
  const key = `auth-ip:${req.ip ?? req.socket.remoteAddress ?? "unknown"}`;
  const now = Date.now();
  let b = ipBuckets.get(key);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + IP_WINDOW_MS };
    ipBuckets.set(key, b);
  }
  b.count += 1;
  sweep(ipBuckets, now);
  if (b.count > IP_LIMIT) {
    const retryAfter = Math.max(1, Math.ceil((b.resetAt - now) / 1000));
    res.set("Retry-After", String(retryAfter));
    res.status(429).json({ error: "rate_limited", retryAfter });
    return true;
  }
  return false;
}

function emailFailRateLimit(email: string, res: Response): boolean {
  const key = `auth-email-fail:${email}`;
  const now = Date.now();
  let b = emailFailBuckets.get(key);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + EMAIL_WINDOW_MS };
    emailFailBuckets.set(key, b);
  }
  b.count += 1;
  sweep(emailFailBuckets, now);
  if (b.count > EMAIL_FAIL_LIMIT) {
    const retryAfter = Math.max(1, Math.ceil((b.resetAt - now) / 1000));
    res.set("Retry-After", String(retryAfter));
    res.status(429).json({ error: "rate_limited", retryAfter });
    return true;
  }
  return false;
}

function recordEmailFail(email: string): void {
  const key = `auth-email-fail:${email}`;
  const now = Date.now();
  let b = emailFailBuckets.get(key);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + EMAIL_WINDOW_MS };
    emailFailBuckets.set(key, b);
  }
  b.count += 1;
}

// ── Cookie helpers ─────────────────────────────────────────────────────────
const REFRESH_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function setRefreshCookie(res: Response, token: string): void {
  res.cookie("rt", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api/auth",
    maxAge: REFRESH_MAX_AGE_MS,
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie("rt", {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api/auth",
  });
}

function userObject(
  id: string,
  email: string,
  name: string | null,
  emailVerified: boolean,
) {
  return {
    id,
    email,
    name: name ?? undefined,
    avatarUrl: undefined as string | undefined,
    emailVerified,
    providers: [] as string[],
  };
}

// All account endpoints require DB + JWT secret; fail soft with 503 when
// the server is running in guests-only mode (no DATABASE_URL).
router.use(requireAuthConfig);

// ── POST /signup ───────────────────────────────────────────────────────────
router.post("/signup", async (req: Request, res: Response) => {
  if (ipRateLimit(req, res)) return;

  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const password = parsed.data.password;

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "An account with this email already exists." });
    return;
  }

  const passwordHash = await hashPassword(password);

  const [user] = await db
    .insert(users)
    .values({
      email,
      emailVerified: false,
      passwordHash,
      name: parsed.data.name ?? null,
    })
    .returning();

  await db.insert(userStats).values({ userId: user.id });

  const { token, tokenHash } = createRefreshToken();
  await db.insert(refreshTokens).values({
    userId: user.id,
    familyId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + REFRESH_MAX_AGE_MS),
    userAgent: req.get("user-agent") ?? undefined,
  });

  const accessToken = await signAccessToken(user.id);
  setRefreshCookie(res, token);

  res.json({
    accessToken,
    user: userObject(user.id, user.email, user.name, user.emailVerified),
  });
});

// ── POST /login ────────────────────────────────────────────────────────────
router.post("/login", async (req: Request, res: Response) => {
  if (ipRateLimit(req, res)) return;

  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const password = parsed.data.password;

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    // Unknown email: run a dummy scrypt to equalize timing, then generic 401.
    await dummyScrypt();
    recordEmailFail(email);
    if (emailFailRateLimit(email, res)) return;
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const ok =
    user.passwordHash !== null && user.passwordHash !== undefined
      ? await verifyPassword(password, user.passwordHash)
      : false;

  if (!ok) {
    // OAuth-only or wrong password: generic 401, same timing path (scrypt ran).
    await dummyScrypt();
    recordEmailFail(email);
    if (emailFailRateLimit(email, res)) return;
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const { token, tokenHash } = createRefreshToken();
  await db.insert(refreshTokens).values({
    userId: user.id,
    familyId: user.id,
    tokenHash,
    expiresAt: new Date(Date.now() + REFRESH_MAX_AGE_MS),
    userAgent: req.get("user-agent") ?? undefined,
  });

  const accessToken = await signAccessToken(user.id);
  setRefreshCookie(res, token);

  res.json({
    accessToken,
    user: userObject(user.id, user.email, user.name, user.emailVerified),
  });
});

// ── POST /refresh ──────────────────────────────────────────────────────────
router.post("/refresh", async (req: Request, res: Response) => {
  // CSRF defense: require custom header.
  if (req.get("X-Requested-With") !== "dsa-trace") {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const token = req.cookies?.rt as string | undefined;
  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const tokenHash = createHash("sha256").update(token).digest("hex");

  const [row] = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, tokenHash))
    .limit(1);

  const now = Date.now();

  if (!row) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const isRevoked = row.revokedAt !== null;
  const isExpired = new Date(row.expiresAt).getTime() <= now;

  if (isRevoked) {
    const replacedAt = row.replacedAt ? new Date(row.replacedAt).getTime() : 0;
    // Multi-tab race: this tab's token was rotated < 10s ago by another tab.
    if (replacedAt && now - replacedAt < 10_000) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    // Otherwise: suspected token reuse / theft → revoke the entire family.
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(refreshTokens.familyId, row.familyId),
          isNull(refreshTokens.revokedAt),
        ),
      );
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (isExpired) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  // Rotate: mark the presented token replaced/revoked, issue a new one.
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date(), replacedAt: new Date() })
    .where(eq(refreshTokens.id, row.id));

  const { token: newToken, tokenHash: newTokenHash } = createRefreshToken();
  await db.insert(refreshTokens).values({
    userId: row.userId,
    familyId: row.familyId,
    tokenHash: newTokenHash,
    expiresAt: new Date(Date.now() + REFRESH_MAX_AGE_MS),
    userAgent: req.get("user-agent") ?? undefined,
  });

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, row.userId))
    .limit(1);

  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const accessToken = await signAccessToken(user.id);
  setRefreshCookie(res, newToken);

  res.json({
    accessToken,
    user: userObject(user.id, user.email, user.name, user.emailVerified),
  });
});

// ── POST /logout ───────────────────────────────────────────────────────────
router.post("/logout", async (req: Request, res: Response) => {
  const token = req.cookies?.rt as string | undefined;
  if (token) {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const [row] = await db
      .select({ familyId: refreshTokens.familyId })
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash))
      .limit(1);
    if (row) {
      await db
        .update(refreshTokens)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(refreshTokens.familyId, row.familyId),
            isNull(refreshTokens.revokedAt),
          ),
        );
    }
  }
  clearRefreshCookie(res);
  res.status(204).end();
});

// ── POST /logout-all (requires auth) ───────────────────────────────────────
router.post("/logout-all", requireAuth, async (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(
      and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)),
    );
  res.status(204).end();
});

// ── POST /forgot-password ──────────────────────────────────────────────────
// Always responds generically (no account enumeration). No mailer is wired
// yet: in development the token is logged server-side; in production the
// caller must deliver it by other means until SMTP is configured.
const forgotSchema = z.object({ email: z.string().email() });

router.post("/forgot-password", async (req: Request, res: Response) => {
  if (ipRateLimit(req, res)) return;
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Enter a valid email address." });
    return;
  }
  const email = normalizeEmail(parsed.data.email);
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (user) {
    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    await db.insert(emailTokens).values({
      userId: user.id,
      type: "reset",
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });
    const sent = await sendPasswordResetEmail(email, token);
    if (!sent && !isProduction) {
      req.log.info({ email, token }, "password reset token (dev only — no mailer configured)");
    }
  }
  res.json({ ok: true });
});

// ── POST /reset-password ───────────────────────────────────────────────────
const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

router.post("/reset-password", async (req: Request, res: Response) => {
  if (ipRateLimit(req, res)) return;
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }
  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const [row] = await db
    .select()
    .from(emailTokens)
    .where(
      and(
        eq(emailTokens.tokenHash, tokenHash),
        eq(emailTokens.type, "reset"),
        isNull(emailTokens.usedAt),
      ),
    )
    .limit(1);
  if (!row || new Date(row.expiresAt).getTime() <= Date.now()) {
    res.status(400).json({ error: "This reset link is invalid or expired." });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.password);
  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, row.userId));
  await db
    .update(emailTokens)
    .set({ usedAt: new Date() })
    .where(eq(emailTokens.id, row.id));
  // Force re-login everywhere after a reset.
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.userId, row.userId), isNull(refreshTokens.revokedAt)));
  res.json({ ok: true });
});

// ── POST /change-password (requires auth) ──────────────────────────────────
const changeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

router.post("/change-password", requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = changeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body." });
    return;
  }
  const userId = req.user!.id;
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const ok =
    user.passwordHash !== null && user.passwordHash !== undefined
      ? await verifyPassword(parsed.data.currentPassword, user.passwordHash)
      : false;
  if (!ok) {
    res.status(401).json({ error: "Current password is incorrect." });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, userId));
  // Revoke every other session; keep the current refresh cookie's family out
  // of it when we can identify it, otherwise revoke all (forces re-login).
  const currentCookie = req.cookies?.rt as string | undefined;
  const conditions = [eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)];
  if (currentCookie) {
    const currentHash = createHash("sha256").update(currentCookie).digest("hex");
    conditions.push(ne(refreshTokens.tokenHash, currentHash));
  }
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(...conditions));
  res.json({ ok: true });
});

// ── GET /api/auth/providers ────────────────────────────────────────────────
router.get("/providers", (_req, res) => {
  const google =
    !!process.env["GOOGLE_CLIENT_ID"] &&
    !!process.env["GOOGLE_CLIENT_SECRET"] &&
    !!process.env["GOOGLE_REDIRECT_URI"];
  res.json({ google, apple: false, email: true });
});

export default router;
