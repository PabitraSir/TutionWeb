import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB, isMongoConfigured } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { handleApiError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    if (session.role === "admin") {
      return NextResponse.json({ user: session });
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({ user: session });
    }

    await connectDB();
    const student = await StudentModel.findById(session.userId)
      .select("-pinHash")
      .lean();

    if (!student) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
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
  } catch (err) {
    return handleApiError(err);
  }
}
