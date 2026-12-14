import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

// Auth is parked: the db module must not throw at import time, otherwise the
// api-server cannot boot with only GROQ_API_KEY. Queries fail later if
// DATABASE_URL is missing.
export const pool = new Pool({
  connectionString: process.env["DATABASE_URL"],
});
export const db = drizzle(pool, { schema });

export * from "./schema";
