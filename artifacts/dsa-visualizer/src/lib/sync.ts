/**
 * Cloud sync for local client state (sheet progress, history, settings).
 *
 * Model: one opaque JSON blob per user on the server (`user_sessions`,
 * clientId "main"). Last-write-wins by clientUpdatedAt timestamps:
 * - login: pull server state; if newer than local dirty-marker, apply it
 *   locally (caller reloads); otherwise push local state up.
 * - afterwards: whenever local state is marked dirty (progress/history/
 *   theme writes), the next auto-sync tick pushes it.
 */
import { authedFetch } from "./auth";

const META_KEY = "dsa-trace:sync-meta:v1";

/** localStorage keys included in sync (regenerable caches excluded). */
export const SYNC_KEYS = [
  "dsa-trace:striver-progress:v1",
  "dsa-visualizer-history",
  "dsa-trace-theme",
  "dsa-trace:narration",
  "dsa-trace:compiler-code",
  "dsa-trace:compiler-code-java",
  "dsa-trace:compiler-settings",
  "dsa-trace:viz-code-width",
  "dsa-trace:viz-side-width",
  "dsa-trace:viz-split-pct",
  "dsa-trace:compiler-output-width",
] as const;

interface SyncMeta {
  updatedAt: number;
  lastSyncedAt: number;
}

function readMeta(): SyncMeta {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return { updatedAt: 0, lastSyncedAt: 0 };
    const parsed = JSON.parse(raw) as Partial<SyncMeta>;
    return {
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
      lastSyncedAt: typeof parsed.lastSyncedAt === "number" ? parsed.lastSyncedAt : 0,
    };
  } catch {
    return { updatedAt: 0, lastSyncedAt: 0 };
  }
}

function writeMeta(meta: SyncMeta): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

/** Call from any local-state writer so the next auto-sync pushes changes. */
export function markSyncDirty(): void {
  const meta = readMeta();
  meta.updatedAt = Date.now();
  writeMeta(meta);
}

type SyncValues = Record<string, string | null>;

function collectLocalState(): SyncValues {
  const out: SyncValues = {};
  for (const key of SYNC_KEYS) {
    try {
      out[key] = localStorage.getItem(key);
    } catch {
      out[key] = null;
    }
  }
  return out;
}

function applyLocalState(values: SyncValues): void {
  for (const [key, value] of Object.entries(values)) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // ignore per-key failures
    }
  }
}

interface ServerState {
  values: SyncValues;
  updatedAt: string | null;
}

async function pullState(): Promise<ServerState | null> {
  const res = await authedFetch("/api/sync/state", { method: "GET" });
  if (!res.ok) throw new Error(`Sync pull failed (${res.status})`);
  const body = (await res.json()) as {
    state?: { values?: SyncValues } | null;
    updatedAt?: string | null;
  };
  return {
    values: body.state?.values ?? {},
    updatedAt: body.updatedAt ?? null,
  };
}

/** Push the current local snapshot; returns the client timestamp used. */
export async function pushState(): Promise<number> {
  const meta = readMeta();
  const clientUpdatedAt = meta.updatedAt || Date.now();
  const res = await authedFetch("/api/sync/state", {
    method: "PUT",
    body: JSON.stringify({
      state: { values: collectLocalState() },
      clientUpdatedAt,
    }),
  });
  if (!res.ok) throw new Error(`Sync push failed (${res.status})`);
  writeMeta({ updatedAt: meta.updatedAt, lastSyncedAt: clientUpdatedAt });
  return clientUpdatedAt;
}

/** Push only when local state changed since the last successful sync. */
export async function pushIfDirty(): Promise<boolean> {
  const meta = readMeta();
  if (meta.updatedAt === 0 || meta.updatedAt <= meta.lastSyncedAt) return false;
  await pushState();
  return true;
}

export type SyncOnLoginResult = "pulled" | "pushed" | "current" | "failed";

/**
 * Reconcile local/server state right after login.
 * "pulled" means localStorage was overwritten — caller should reload.
 */
export async function syncOnLogin(): Promise<SyncOnLoginResult> {
  try {
    const server = await pullState();
    const meta = readMeta();
    const serverTs = server?.updatedAt ? Date.parse(server.updatedAt) : 0;
    const hasServerState = server && server.values && Object.keys(server.values).length > 0;
    if (hasServerState && serverTs > meta.updatedAt) {
      applyLocalState(server.values);
      writeMeta({ updatedAt: serverTs, lastSyncedAt: serverTs });
      return "pulled";
    }
    if (meta.updatedAt > 0) {
      await pushState();
      return "pushed";
    }
    if (!hasServerState) {
      await pushState();
      return "pushed";
    }
    return "current";
  } catch {
    return "failed";
  }
}
