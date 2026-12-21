import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const AUTH_COOKIE_NAME = "tuition_auth_token";

export interface SessionUser {
  role: "admin" | "student";
  userId: string;
  name: string;
  classLevel?: number;
  stream?: string | null;
  mobile?: string;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "gyansetu-tuition-secret-key-please-set-JWT_SECRET-in-env";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionUser): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId === "string" &&
      (payload.role === "admin" || payload.role === "student") &&
      typeof payload.name === "string"
    ) {
      return {
        role: payload.role,
        userId: payload.userId,
        name: payload.name,
        classLevel:
          typeof payload.classLevel === "number" ? payload.classLevel : undefined,
        stream: typeof payload.stream === "string" ? payload.stream : null,
        mobile: typeof payload.mobile === "string" ? payload.mobile : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;
    return await verifySessionToken(token);
  } catch {
    return null;
  }
}

export function getAdminCredentials() {
  return {
    username: (process.env.ADMIN_USERNAME || "sir").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "sir1234",
  };
}
