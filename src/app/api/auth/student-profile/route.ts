import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { AUTH_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { CLASS_LEVELS, STREAMS } from "@/lib/constants";
import { handleApiError, jsonError, requireStudent } from "@/lib/api-helpers";
import { serverCache } from "@/lib/dsa-utils";

export async function PATCH(req: Request) {
  try {
    const auth = await requireStudent();
    if (auth.error) return auth.error;

    await connectDB();
    const student = await StudentModel.findById(auth.session.userId);
    if (!student) {
      return jsonError("Student profile not found.", 404);
    }

    const body = await req.json();
    const name = String(body?.name ?? student.name).trim();
    const schoolName = String(body?.schoolName ?? student.schoolName ?? "").trim();
    const classLevel = Number(body?.classLevel ?? student.classLevel);
    const streamRaw =
      body?.stream !== undefined
        ? body.stream
          ? String(body.stream).trim()
          : null
        : student.stream ?? null;
    const avatar =
      typeof body?.avatar === "string" ? body.avatar : student.avatar || "";
    const newPin = typeof body?.newPin === "string" ? body.newPin.trim() : "";

    if (!name || name.length < 2) {
      return jsonError("Please enter your full name.");
    }
    if (!CLASS_LEVELS.includes(classLevel as (typeof CLASS_LEVELS)[number])) {
      return jsonError("Please select a valid Class between 6 and 12.");
    }
    if (
      (classLevel === 11 || classLevel === 12) &&
      (!streamRaw || !STREAMS.includes(streamRaw as (typeof STREAMS)[number]))
    ) {
      return jsonError(
        "Please select a Stream (Science, Arts, or Commerce) for Class 11 or 12."
      );
    }

    const prevClass = student.classLevel;
    student.name = name;
    student.schoolName = schoolName;
    student.classLevel = classLevel;
    student.stream =
      classLevel >= 11
        ? (streamRaw as "Science" | "Arts" | "Commerce")
        : null;
    student.avatar = avatar;
    if (newPin.length > 0) {
      student.pinHash = await bcrypt.hash(newPin, 10);
    }

    await student.save();
    serverCache.invalidate(`batchmates:class:${prevClass}`);
    serverCache.invalidate(`batchmates:class:${student.classLevel}`);

    const token = await signSessionToken({
      role: "student",
      userId: String(student._id),
      name: student.name,
      classLevel: student.classLevel,
      stream: student.stream ?? null,
      mobile: student.mobile,
    });

    const res = NextResponse.json({
      success: true,
      user: {
        role: "student",
        userId: String(student._id),
        name: student.name,
        schoolName: student.schoolName || "",
        classLevel: student.classLevel,
        stream: student.stream ?? null,
        mobile: student.mobile,
        avatar: student.avatar || "",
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
  } catch (err) {
    return handleApiError(err);
  }
}
