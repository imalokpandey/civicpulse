import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import type { Role } from "@prisma/client";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET must be set in production");
}
const secretKey = new TextEncoder().encode(JWT_SECRET ?? "dev-only-insecure-secret");

export const AUTH_COOKIE = "civicpulse_session";
const SESSION_TTL = "7d";

export interface SessionPayload {
  sub: string; // user id
  email: string;
  role: Role;
  name: string;
}

/** Hash a plaintext password. Never store or log the plaintext. */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Issue a signed, short-lived JWT. Stored as an httpOnly cookie, never in localStorage. */
export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(SESSION_TTL)
    .sign(secretKey);
}

/** Verify and decode a session token. Returns null on any failure (expired, tampered, malformed). */
export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Role hierarchy helper for authorization checks. ADMIN can act as AUTHORITY. */
export function hasRole(userRole: Role, required: Role): boolean {
  if (userRole === "ADMIN") return true;
  return userRole === required;
}
