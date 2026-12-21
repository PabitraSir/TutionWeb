import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AssignmentModel } from "@/models/Assignment";
import { AssignmentSubmissionModel } from "@/models/AssignmentSubmission";
import { StudentModel } from "@/models/Student";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const { id } = await context.params;
    const assignment = await AssignmentModel.findById(id).lean();
    if (!assignment) return jsonError("Assignment not found.", 404);

    const [submissions, targetStudents] = await Promise.all([
      AssignmentSubmissionModel.find({ assignmentId: id })
        .sort({ updatedAt: -1 })
        .lean(),
      StudentModel.find({
        classLevel: { $in: assignment.classes },
      })
        .select("-pinHash")
        .lean(),
    ]);

    const filteredTargets = targetStudents.filter((s) => {
      if (
        s.classLevel >= 11 &&
        assignment.streams &&
        assignment.streams.length > 0 &&
        s.stream
      ) {
        return assignment.streams.includes(s.stream);
      }
      return true;
    });

    const submittedStudentIds = new Set(
      submissions.map((sub) => String(sub.studentId))
    );

    const pendingStudents = filteredTargets
      .filter((s) => !submittedStudentIds.has(String(s._id)))
      .map((s) => ({
        id: String(s._id),
        name: s.name,
        classLevel: s.classLevel,
        stream: s.stream ?? null,
        mobile: s.mobile,
      }));

    return NextResponse.json({
      assignment: { ...assignment, id: String(assignment._id) },
      submissions: submissions.map((sub) => ({ ...sub, id: String(sub._id) })),
      pendingStudents,
      submittedCount: submissions.length,
      totalTargetCount: filteredTargets.length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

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

    const submissionId = String(body?.submissionId || "");
    const marksAwarded =
      body?.marksAwarded !== undefined && body?.marksAwarded !== null
        ? Number(body.marksAwarded)
        : null;
    const teacherFeedback = String(body?.teacherFeedback || "");

    const sub = await AssignmentSubmissionModel.findOneAndUpdate(
      { _id: submissionId, assignmentId: id },
      {
        marksAwarded,
        teacherFeedback,
        status: "graded",
      },
      { new: true }
    );

    if (!sub) return jsonError("Submission not found.", 404);

    return NextResponse.json({
      success: true,
      submission: { ...sub.toObject(), id: String(sub._id) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
