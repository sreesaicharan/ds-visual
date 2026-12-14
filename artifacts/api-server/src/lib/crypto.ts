import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { ScryptOptions } from "node:crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

function scryptAsync(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (err, derived) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derived as Buffer);
    });
  });
}

// ── Password policy ────────────────────────────────────────────────────────
export const PASSWORD_MIN_LEN = 8;
export const PASSWORD_MAX_LEN = 128;

// scrypt parameters (N=32768, r=8, p=1, keylen 64, maxmem 64MB).
const SCRYPT_N = 32768;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;
const SCRYPT_MAXMEM = 64 * 1024 * 1024;

const SCRYPT_PREFIX = "scrypt";

function validatePassword(password: string): void {
  if (typeof password !== "string") throw new Error("password must be a string");
  if (password.length < PASSWORD_MIN_LEN || password.length > PASSWORD_MAX_LEN) {
    throw new Error(
      `Password must be between ${PASSWORD_MIN_LEN} and ${PASSWORD_MAX_LEN} characters.`,
    );
  }
}

/**
 * Hash a password with scrypt.
 * Storage format: scrypt$N$r$p$saltB64$hashB64
 */
export async function hashPassword(password: string): Promise<string> {
  validatePassword(password);
  const salt = randomBytes(16);
  const derived = (await scryptAsync(
    password,
    salt,
    SCRYPT_KEYLEN,
    { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: SCRYPT_MAXMEM },
  )) as Buffer;
  return [
    SCRYPT_PREFIX,
    String(SCRYPT_N),
    String(SCRYPT_R),
    String(SCRYPT_P),
    salt.toString("base64"),
    derived.toString("base64"),
  ].join("$");
}

/**
 * Verify a password against a stored scrypt hash.
 * Returns false for malformed hashes (never throws on bad input).
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  try {
    validatePassword(password);
    const parts = stored.split("$");
    if (parts.length !== 6 || parts[0] !== SCRYPT_PREFIX) return false;
    const [, nStr, rStr, pStr, saltB64, hashB64] = parts;
    const salt = Buffer.from(saltB64, "base64");
    const expected = Buffer.from(hashB64, "base64");
    if (salt.length !== 16 || expected.length !== SCRYPT_KEYLEN) return false;
    const derived = (await scryptAsync(
      password,
      salt,
      SCRYPT_KEYLEN,
      {
        N: Number(nStr),
        r: Number(rStr),
        p: Number(pStr),
        maxmem: SCRYPT_MAXMEM,
      },
    )) as Buffer;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Run a dummy scrypt so an unknown-email login takes the same time as a real
 * verification (timing equalization against user-enumeration).
 */
export async function dummyScrypt(): Promise<void> {
  const salt = randomBytes(16);
  await scryptAsync(
    "do-not-use-this-dummy-password",
    salt,
    SCRYPT_KEYLEN,
    { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: SCRYPT_MAXMEM },
  );
}

// ── JWT secret ─────────────────────────────────────────────────────────────
const JWT_SECRET_RAW = process.env["JWT_SECRET"];

function requireJwtSecret(): string {
  if (!JWT_SECRET_RAW || JWT_SECRET_RAW.length < 32) {
    throw new Error(
      "JWT_SECRET must be set and at least 32 characters long.",
    );
  }
  return JWT_SECRET_RAW;
}

export const JWT_ISSUER = "dsa-trace";
export const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes

export interface AccessTokenPayload extends JWTPayload {
  sub: string;
}

/**
 * Sign an access token (HS256): sub, iat, exp (15 min), iss: "dsa-trace".
 */
export async function signAccessToken(userId: string): Promise<string> {
  const secret = requireJwtSecret();
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ sub: userId } as AccessTokenPayload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(JWT_ISSUER)
    .setSubject(userId)
    .setIssuedAt(now)
    .setExpirationTime(now + ACCESS_TTL_SECONDS)
    .sign(new TextEncoder().encode(secret));
}

/**
 * Verify an access token: signature, issuer, expiry. Returns the payload or throws.
 */
export async function verifyAccessToken(
  token: string,
): Promise<AccessTokenPayload> {
  const secret = requireJwtSecret();
  const { payload } = await jwtVerify(
    token,
    new TextEncoder().encode(secret),
    {
      issuer: JWT_ISSUER,
    },
  );
  return payload as AccessTokenPayload;
}

// ── Refresh token ──────────────────────────────────────────────────────────
/**
 * Generate a refresh token: 32 random bytes, base64url. Returns the raw token
 * (to be set in a cookie, once) and its SHA-256 hash (to be stored).
 */
export function createRefreshToken(): {
  token: string;
  tokenHash: string;
} {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return { token, tokenHash };
}
