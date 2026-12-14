import { Router, type Response } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "@workspace/db";
import { userSessions } from "@workspace/db/schema";
import { requireAuth, type AuthedRequest } from "../middlewares/auth";
import { requireAuthConfig } from "../lib/authConfig";

const router = Router();

const CLIENT_ID = "main";
const MAX_STATE_BYTES = 1_500_000;

router.use(requireAuthConfig);

function isRecord(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** GET /api/sync/state — the caller's last synced client state (or null). */
router.get("/state", requireAuth, async (req: AuthedRequest, res: Response) => {
  const userId = req.user!.id;
  const [row] = await db
    .select()
    .from(userSessions)
    .where(and(eq(userSessions.userId, userId), eq(userSessions.clientId, CLIENT_ID)))
    .limit(1);
  res.json({
    state: row?.data ?? null,
    updatedAt: row?.updatedAt ?? null,
  });
});

/** PUT /api/sync/state — upsert the caller's client state blob. */
router.put("/state", requireAuth, async (req: AuthedRequest, res: Response) => {
  const body = req.body as { state?: unknown; clientUpdatedAt?: unknown };
  if (!isRecord(body?.state)) {
    res.status(400).json({ error: "state must be a JSON object." });
    return;
  }
  const serialized = JSON.stringify(body.state);
  if (serialized.length > MAX_STATE_BYTES) {
    res.status(413).json({ error: "Synced state is too large." });
    return;
  }

  const userId = req.user!.id;
  const now = new Date();
  const [row] = await db
    .insert(userSessions)
    .values({
      userId,
      clientId: CLIENT_ID,
      title: "main sync",
      data: body.state,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [userSessions.userId, userSessions.clientId],
      set: { data: body.state, updatedAt: now },
    })
    .returning();

  res.json({ ok: true, updatedAt: row?.updatedAt ?? now });
});

export default router;
