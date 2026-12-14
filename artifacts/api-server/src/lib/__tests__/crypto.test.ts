import { beforeAll, describe, expect, it } from "vitest";

type CryptoModule = typeof import("../crypto");
let crypto: CryptoModule;

beforeAll(async () => {
  // crypto.ts captures JWT_SECRET at module load — set it before importing.
  process.env["JWT_SECRET"] = "test-secret-that-is-at-least-32-characters-long";
  crypto = await import("../crypto");
});

describe("password hashing (scrypt)", () => {
  it("hashes and verifies a password", async () => {
    const hash = await crypto.hashPassword("correct horse battery staple");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await crypto.verifyPassword("correct horse battery staple", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await crypto.hashPassword("correct horse battery staple");
    expect(await crypto.verifyPassword("wrong password", hash)).toBe(false);
  });

  it("enforces minimum length", async () => {
    await expect(crypto.hashPassword("short")).rejects.toThrow(/between 8 and 128/i);
  });

  it("returns false (never throws) for malformed stored hashes", async () => {
    expect(await crypto.verifyPassword("whatever-pass", "not-a-hash")).toBe(false);
    expect(await crypto.verifyPassword("whatever-pass", "")).toBe(false);
  });
});

describe("access tokens (JWT)", () => {
  it("signs and verifies a token round-trip", async () => {
    const token = await crypto.signAccessToken("user-123");
    const payload = await crypto.verifyAccessToken(token);
    expect(payload.sub).toBe("user-123");
    expect(payload.iss).toBe(crypto.JWT_ISSUER);
  });

  it("rejects a tampered token", async () => {
    const token = await crypto.signAccessToken("user-123");
    await expect(crypto.verifyAccessToken(token + "x")).rejects.toThrow();
  });
});

describe("refresh tokens", () => {
  it("creates unique tokens with stable hashes", () => {
    const a = crypto.createRefreshToken();
    const b = crypto.createRefreshToken();
    expect(a.token).not.toBe(b.token);
    expect(a.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(a.tokenHash).not.toBe(b.tokenHash);
  });
});
