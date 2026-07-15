import { cookies } from "next/headers";
import { AUTH_COOKIE, verifySession, type SessionPayload } from "./auth";

/** Reads and verifies the current session from the request cookie jar. Server-only. */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySession(store.get(AUTH_COOKIE)?.value);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new AuthError("Not authenticated", 401);
  return session;
}

export async function requireRole(role: "AUTHORITY" | "ADMIN" | "CITIZEN"): Promise<SessionPayload> {
  const session = await requireSession();
  const ok = session.role === "ADMIN" || session.role === role;
  if (!ok) throw new AuthError("Not authorized", 403);
  return session;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
