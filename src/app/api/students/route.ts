import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { StudentModel } from "@/models/Student";
import { AssignmentSubmissionModel } from "@/models/AssignmentSubmission";
import { TestSubmissionModel } from "@/models/TestSubmission";
import { handleApiError, requireAdmin } from "@/lib/api-helpers";

export async function GET(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const classFilter = searchParams.get("classLevel");
    const streamFilter = searchParams.get("stream");
    const search = (searchParams.get("q") || "").trim();

    const query: Record<string, unknown> = {};
    if (classFilter && classFilter !== "all") {
      query.classLevel = Number(classFilter);
    }
    if (streamFilter && streamFilter !== "all") {
      query.stream = streamFilter;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { mobile: { $regex: search, $options: "i" } },
        { schoolName: { $regex: search, $options: "i" } },
      ];
    }

    const [students, assignmentCounts, testCounts] = await Promise.all([
      StudentModel.find(query).select("-pinHash").sort({ createdAt: -1 }).lean(),
      AssignmentSubmissionModel.aggregate([
        { $group: { _id: "$studentId", count: { $sum: 1 } } },
      ]),
      TestSubmissionModel.aggregate([
        { $group: { _id: "$studentId", count: { $sum: 1 } } },
      ]),
    ]);

    const aMap = new Map<string, number>();
    for (const row of assignmentCounts) {
      aMap.set(String(row._id), row.count);
    }
    const tMap = new Map<string, number>();
    for (const row of testCounts) {
      tMap.set(String(row._id), row.count);
    }

    const enriched = students.map((s) => ({
      id: String(s._id),
      name: s.name,
      schoolName: s.schoolName || "",
      classLevel: s.classLevel,
      stream: s.stream ?? null,
      mobile: s.mobile,
      avatar: s.avatar || "",
      registeredByTeacher: Boolean(s.registeredByTeacher),
      lastActiveAt: s.lastActiveAt,
      createdAt: s.createdAt,
      assignmentsSubmitted: aMap.get(String(s._id)) || 0,
      testsAttempted: tMap.get(String(s._id)) || 0,
    }));

    return NextResponse.json({ students: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}
