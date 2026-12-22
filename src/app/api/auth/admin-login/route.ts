import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { verifyAdminLogin } from "@/lib/admin-credentials";
import { jsonError } from "@/lib/api-helpers";
import { siteConfig } from "@/lib/site-config";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body?.username || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const result = await verifyAdminLogin(username, password);
    if (!result.valid) {
      return jsonError("Invalid Academic Coach username or password.", 401);
    }

    const coachDisplayName = result.teacherName || siteConfig.teacherName;

    const token = await signSessionToken({
      role: "admin",
      userId: "admin-sir",
      name: coachDisplayName,
    });

    const res = NextResponse.json({
      success: true,
      user: {
        role: "admin",
        userId: "admin-sir",
        name: coachDisplayName,
      },
    });

    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return res;
  } catch {
    return jsonError("Invalid request payload.", 400);
  }
}
