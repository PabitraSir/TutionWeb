import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { serverCache } from "@/lib/dsa-utils";
import {
  getStudentClassFilter,
  handleApiError,
  requireStudent,
} from "@/lib/api-helpers";

export async function GET() {
  try {
    const auth = await requireStudent();
    if (auth.error) return auth.error;

    await connectDB();

    const { classLevel } = await getStudentClassFilter(auth.session);
    const cacheKey = `batchmates:class:${classLevel}`;
    const cached = serverCache.get(cacheKey);

    if (cached) {
      return NextResponse.json({
        classLevel,
        batchmates: cached,
      });
    }

    // Indexed query on { classLevel: 1, name: 1 }; excludes private fields like mobile/pinHash
    const students = await StudentModel.find({ classLevel })
      .select("name schoolName classLevel stream avatar")
      .sort({ name: 1 })
      .lean();

    const formatted = students.map((s) => ({
      id: String(s._id),
      name: s.name,
      schoolName: s.schoolName || "",
      classLevel: s.classLevel,
      stream: s.stream ?? null,
      avatar: s.avatar || "",
    }));

    serverCache.set(cacheKey, formatted);

    return NextResponse.json({
      classLevel,
      batchmates: formatted,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
