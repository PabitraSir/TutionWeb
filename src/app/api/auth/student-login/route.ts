import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { AUTH_COOKIE_NAME, signSessionToken } from "@/lib/auth";
import { normalizeMobile } from "@/lib/constants";
import { handleApiError, jsonError } from "@/lib/api-helpers";

export async function POST(req: Request) {
  try {
    await connectDB();
    const body = await req.json();
    const mobile = normalizeMobile(String(body?.mobile || ""));
    const pin = String(body?.pin || "").trim();

    if (mobile.length !== 10) {
      return jsonError("Please enter your 10-digit mobile number.");
    }
    if (!pin) {
      return jsonError("Please enter your 4-digit PIN (default is 1234 if your Coach registered you).");
    }

    const student = await StudentModel.findOne({ mobile });
    if (!student) {
      return jsonError(
        "Mobile number not found. Please register first or ask your Academic Coach to register you.",
        404
      );
    }

    const valid = await bcrypt.compare(pin, student.pinHash);
    if (!valid) {
      return jsonError(
        "Wrong PIN. If you forgot your PIN, message your Academic Coach on WhatsApp to reset it.",
        401
      );
    }

    student.lastActiveAt = new Date();
    await student.save();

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
        classLevel: student.classLevel,
        stream: student.stream ?? null,
        mobile: student.mobile,
        avatar: student.avatar,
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
