import "server-only";

import crypto from "crypto";
import { cookies } from "next/headers";
import { STAFF_COOKIE_NAME, STAFF_SESSION_MAX_AGE } from "@/lib/constants";
import { getServerEnv } from "@/lib/env";

function getSigningKey(): string {
  const env = getServerEnv();
  // Derive a dedicated HMAC key from server-only secrets
  return crypto
    .createHash("sha256")
    .update(`staff-session:${env.STAFF_PIN}:${env.SUPABASE_SERVICE_ROLE_KEY}`)
    .digest("hex");
}

function signPayload(expiresAt: number): string {
  const payload = String(expiresAt);
  const sig = crypto
    .createHmac("sha256", getSigningKey())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payload, sig] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningKey())
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

/**
 * Performs a constant-time comparison of the submitted 6-digit PIN against STAFF_PIN.
 */
export function verifyPinInput(pin: string): boolean {
  const env = getServerEnv();
  const submitted = Buffer.from(pin, "utf8");
  const expected = Buffer.from(env.STAFF_PIN, "utf8");

  if (submitted.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(submitted, expected);
}

/**
 * Sets an httpOnly signed cookie valid for 8 hours.
 */
export async function createStaffSession(): Promise<void> {
  const env = getServerEnv();
  const expiresAt = Date.now() + STAFF_SESSION_MAX_AGE * 1000;
  const token = signPayload(expiresAt);
  const cookieStore = await cookies();

  cookieStore.set(STAFF_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: STAFF_SESSION_MAX_AGE,
  });
}

/**
 * Clears the staff session cookie.
 */
export async function clearStaffSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(STAFF_COOKIE_NAME);
}

/**
 * Returns true if the current request carries a valid, unexpired staff_auth cookie.
 */
export async function isStaffAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(STAFF_COOKIE_NAME)?.value;
    if (!token) {
      return false;
    }
    return verifyToken(token);
  } catch {
    return false;
  }
}
