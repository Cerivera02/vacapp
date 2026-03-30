import { SignJWT, jwtVerify } from "jose";
import { getAuthSecretKey } from "@/lib/auth/secret";
import type { UserRole } from "@/lib/types/domain";

export type SessionPayload = {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
};

const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 días

export function getSessionMaxAgeSeconds(): number {
  return COOKIE_MAX_AGE_SEC;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  const key = getAuthSecretKey();
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${COOKIE_MAX_AGE_SEC}s`)
    .sign(key);
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const key = getAuthSecretKey();
    const { payload } = await jwtVerify(token, key);
    const sub = payload.sub;
    const email = payload.email;
    const name = payload.name;
    const role = payload.role;
    if (
      typeof sub !== "string" ||
      typeof email !== "string" ||
      typeof name !== "string" ||
      (role !== "super_admin" &&
        role !== "ranch_admin" &&
        role !== "rancher")
    ) {
      return null;
    }
    return { sub, email, name, role };
  } catch {
    return null;
  }
}
