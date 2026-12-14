import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyzeRouter from "./analyze";
import authRouter from "./auth";
import syncRouter from "./sync";
import { requireAuth } from "../middlewares/auth";
import { db } from "@workspace/db";
import { users } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyzeRouter);

// Auth routes are mounted at /api/auth (this router itself is mounted
// under /api in app.ts, so the inner prefix is just /auth).
router.use("/auth", authRouter);

// Per-user client-state sync (sheet progress, history, settings).
router.use("/sync", syncRouter);

// ── GET /api/me (requires auth) ────────────────────────────────────────────
router.get("/me", requireAuth, async (req, res) => {
  const userId = (req as { user?: { id: string } }).user?.id;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      emailVerified: users.emailVerified,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name ?? undefined,
      avatarUrl: undefined as string | undefined,
      emailVerified: user.emailVerified,
      providers: [] as string[],
    },
  });
});

export default router;
