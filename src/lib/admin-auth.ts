/**
 * Admin session handling.
 *
 * A session is a signed token: `<issuedAtMs>.<hex-hmac>`, where the HMAC is
 * over the issuedAt string keyed by ADMIN_SESSION_SECRET. No DB needed — a
 * single shared password gates the admin panel.
 *
 * Uses Web Crypto (globalThis.crypto.subtle) so the exact same code verifies
 * in both the Edge middleware and Node route handlers.
 */

export const ADMIN_COOKIE = "admin_session";

// 7 days.
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("Missing ADMIN_SESSION_SECRET env var.");
  }
  return secret;
}

const encoder = new TextEncoder();

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Constant-time string compare to avoid leaking match position via timing. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) {
    out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return out === 0;
}

/** Mint a signed session token for the cookie value. */
export async function createSessionToken(): Promise<string> {
  const issuedAt = String(Date.now());
  const sig = await hmac(issuedAt, getSecret());
  return `${issuedAt}.${sig}`;
}

/** Verify a session token: valid signature and not expired. */
export async function verifySessionToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token) return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;

  const issuedAt = token.slice(0, dot);
  const sig = token.slice(dot + 1);

  const issuedAtMs = Number(issuedAt);
  if (!Number.isFinite(issuedAtMs)) return false;
  if (Date.now() - issuedAtMs > SESSION_TTL_MS) return false;

  const expected = await hmac(issuedAt, getSecret());
  return timingSafeEqual(sig, expected);
}

/** Check a submitted password against ADMIN_PASSWORD (constant-time). */
export function checkPassword(submitted: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(submitted, expected);
}

export const SESSION_COOKIE_MAX_AGE = SESSION_TTL_MS / 1000;
