import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";
import { CLASS_LEVELS, STREAMS, normalizeMobile } from "@/lib/constants";
import { serverCache } from "@/lib/dsa-utils";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const { id } = await context.params;
    const body = await req.json();

    const student = await StudentModel.findById(id);
    if (!student) return jsonError("Student not found.", 404);

    const prevClass = student.classLevel;
    if (typeof body.name === "string" && body.name.trim()) {
      student.name = body.name.trim();
    }
    if (typeof body.schoolName === "string") {
      student.schoolName = body.schoolName.trim();
    }
    if (body.classLevel !== undefined) {
      const cls = Number(body.classLevel);
      if (CLASS_LEVELS.includes(cls as (typeof CLASS_LEVELS)[number])) {
        student.classLevel = cls;
        if (cls < 11) {
          student.stream = null;
        }
      }
    }
    if (body.stream !== undefined && student.classLevel >= 11) {
      if (STREAMS.includes(body.stream)) {
        student.stream = body.stream;
      }
    }
    if (typeof body.mobile === "string" && body.mobile.trim()) {
      const norm = normalizeMobile(body.mobile);
      if (norm.length === 10) {
        student.mobile = norm;
      }
    }
    if (typeof body.resetPin === "string" && body.resetPin.trim()) {
      student.pinHash = await bcrypt.hash(body.resetPin.trim(), 10);
    }

    await student.save();
    serverCache.invalidate(`batchmates:class:${prevClass}`);
    serverCache.invalidate(`batchmates:class:${student.classLevel}`);

    return NextResponse.json({
      success: true,
      student: {
        id: String(student._id),
        name: student.name,
        classLevel: student.classLevel,
        stream: student.stream,
        mobile: student.mobile,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const { id } = await context.params;
    const deleted = await StudentModel.findByIdAndDelete(id);
    if (!deleted) return jsonError("Student not found.", 404);
    serverCache.invalidate(`batchmates:class:${deleted.classLevel}`);

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
