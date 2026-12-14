import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";

/**
 * Persistent analyze-response cache (PostgreSQL-backed, 48h TTL checked in
 * code). The in-memory cache in api-server stays the fast path; rows here
 * survive restarts and are shared across instances when DATABASE_URL is set.
 */
export const analyzeCache = pgTable("analyze_cache", {
  key: text("key").primaryKey(),
  result: jsonb("result").notNull(),
  model: text("model").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
