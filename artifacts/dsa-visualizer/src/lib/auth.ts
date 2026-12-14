import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "./ai/client";

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  emailVerified: boolean;
}

const AUTH_EVENT = "dsa-trace-auth";

/** Access token lives in memory only (never localStorage); the refresh
 *  cookie (httpOnly, server-set) survives reloads and mints new ones. */
let accessToken: string | null = null;
export function getAccessToken(): string | null {
  return accessToken;
}

export function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

interface AuthResponse {
  accessToken?: string;
  user?: AuthUser;
  error?: string;
}

async function parseBody(res: Response): Promise<AuthResponse> {
  try {
    return (await res.json()) as AuthResponse;
  } catch {
    return {};
  }
}

async function refreshOnce(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "dsa-trace",
      },
    });
    if (!res.ok) return false;
    const body = await parseBody(res);
    if (body.accessToken) accessToken = body.accessToken;
    return true;
  } catch {
    return false;
  }
}

/** Authenticated fetch: bearer token + credentials; one refresh-and-retry on 401. */
export async function authedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const doFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      credentials: "include",
      ...init,
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        "X-Requested-With": "dsa-trace",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...((init.headers as Record<string, string> | undefined) ?? {}),
      },
    });
  const res = await doFetch();
  if (res.status === 401 && path !== "/api/auth/refresh") {
    if (await refreshOnce()) return doFetch();
  }
  return res;
}

async function authPost(path: string, payload: unknown): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "dsa-trace",
    },
    body: JSON.stringify(payload),
  });
  const body = await parseBody(res);
  if (!res.ok) {
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return body;
}

export async function fetchMe(): Promise<AuthUser | null> {
  try {
    const res = await authedFetch("/api/me", { method: "GET" });
    if (!res.ok) return null;
    const body = await parseBody(res);
    return body.user ?? null;
  } catch {
    return null;
  }
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const body = await authPost("/api/auth/login", { email, password });
  if (body.accessToken) accessToken = body.accessToken;
  notifyAuthChanged();
  return body.user as AuthUser;
}

export async function register(
  email: string,
  password: string,
  name?: string,
): Promise<AuthUser> {
  const body = await authPost("/api/auth/signup", {
    email,
    password,
    ...(name?.trim() ? { name: name.trim() } : {}),
  });
  if (body.accessToken) accessToken = body.accessToken;
  notifyAuthChanged();
  return body.user as AuthUser;
}

export async function logout(): Promise<void> {
  try {
    await authedFetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Local sign-out proceeds even if the server call fails.
  }
  accessToken = null;
  notifyAuthChanged();
}

export async function forgotPassword(email: string): Promise<void> {
  await authPost("/api/auth/forgot-password", { email });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await authPost("/api/auth/reset-password", { token, password });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await authedFetch("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!res.ok) {
    const body = await parseBody(res);
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
}

/**
 * Whether the API has accounts configured (DATABASE_URL + JWT_SECRET).
 * Guests-only deployments (no DB) answer 503 on /api/auth/providers; the
 * header hides the Sign in button instead of offering a dead-end modal.
 * Definitive HTTP answers are cached for the session; network failures
 * (e.g. a sleeping free-tier API) are not cached so a later mount retries.
 */
let configuredCache: boolean | null = null;
let configuredPromise: Promise<boolean> | null = null;

export function fetchAuthConfigured(): Promise<boolean> {
  if (configuredCache !== null) return Promise.resolve(configuredCache);
  if (!configuredPromise) {
    configuredPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/providers`);
        configuredCache = res.ok;
        return configuredCache;
      } catch {
        return false;
      } finally {
        configuredPromise = null;
      }
    })();
  }
  return configuredPromise;
}

/** null while unknown, then true (accounts on) / false (guests-only). */
export function useAuthConfigured(): boolean | null {
  const [configured, setConfigured] = useState<boolean | null>(configuredCache);
  useEffect(() => {
    if (configuredCache !== null) {
      setConfigured(configuredCache);
      return;
    }
    let alive = true;
    void fetchAuthConfigured().then((v) => {
      if (alive) setConfigured(v);
    });
    return () => {
      alive = false;
    };
  }, []);
  return configured;
}

/** Current user + refetch, kept fresh across components via AUTH_EVENT. */
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const refetch = useCallback(async () => {
    const u = await fetchMe();
    setUser(u);
    setLoading(false);
    return u;
  }, []);
  useEffect(() => {
    void refetch();
    const onChange = () => void refetch();
    window.addEventListener(AUTH_EVENT, onChange);
    return () => window.removeEventListener(AUTH_EVENT, onChange);
  }, [refetch]);
  return { user, loading, refetch };
}
