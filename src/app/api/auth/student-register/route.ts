import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { AUTH_COOKIE_NAME, getSession, signSessionToken } from "@/lib/auth";
import { CLASS_LEVELS, STREAMS, normalizeMobile } from "@/lib/constants";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { serverCache } from "@/lib/dsa-utils";

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();

    const name = String(body?.name || "").trim();
    const schoolName = String(body?.schoolName || "").trim();
    const classLevel = Number(body?.classLevel);
    const streamRaw = body?.stream ? String(body.stream).trim() : null;
    const mobile = normalizeMobile(String(body?.mobile || ""));
    const pinRaw = String(body?.pin || "1234").trim() || "1234";
    const avatar = typeof body?.avatar === "string" ? body.avatar : "";
    const requestedByTeacher = Boolean(body?.registeredByTeacher);

    if (!name || name.length < 2) {
      return jsonError("Please enter student's full name.");
    }
    if (!CLASS_LEVELS.includes(classLevel as (typeof CLASS_LEVELS)[number])) {
      return jsonError("Please select a valid Class between 6 and 12.");
    }
    if ((classLevel === 11 || classLevel === 12) && (!streamRaw || !STREAMS.includes(streamRaw as (typeof STREAMS)[number]))) {
      return jsonError("Please select a Stream (Science, Arts, or Commerce) for Class 11 or 12.");
    }
    if (mobile.length !== 10) {
      return jsonError("Please enter a valid 10-digit mobile number.");
    }

    const existing = await StudentModel.findOne({ mobile }).lean();
    if (existing) {
      return jsonError(
        "This mobile number is already registered! Please use Student Login instead.",
        409
      );
    }

    const session = await getSession();
    const isTeacherAction = requestedByTeacher && session?.role === "admin";

    const pinHash = await bcrypt.hash(pinRaw, 10);
    const student = await StudentModel.create({
      name,
      schoolName,
      classLevel,
      stream: classLevel >= 11 ? streamRaw : null,
      mobile,
      pinHash,
      avatar,
      registeredByTeacher: isTeacherAction,
      lastActiveAt: new Date(),
    });

    serverCache.invalidate(`batchmates:class:${student.classLevel}`);

    const userPayload = {
      role: "student" as const,
      userId: String(student._id),
      name: student.name,
      classLevel: student.classLevel,
      stream: student.stream ?? null,
      mobile: student.mobile,
    };

    const res = NextResponse.json(
      {
        success: true,
        student: {
          id: String(student._id),
          name: student.name,
          schoolName: student.schoolName || "",
          classLevel: student.classLevel,
          stream: student.stream,
          mobile: student.mobile,
          avatar: student.avatar,
          registeredByTeacher: student.registeredByTeacher,
        },
      },
      { status: 201 }
    );

    // If a student registered themselves, log them in immediately
    if (!isTeacherAction) {
      const token = await signSessionToken(userPayload);
      res.cookies.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
