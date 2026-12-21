import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AssignmentModel } from "@/models/Assignment";
import { AssignmentSubmissionModel } from "@/models/AssignmentSubmission";
import { StudentModel } from "@/models/Student";
import { handleApiError, jsonError, requireStudent } from "@/lib/api-helpers";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireStudent();
    if (auth.error) return auth.error;

    await connectDB();
    const { id } = await context.params;
    const assignment = await AssignmentModel.findById(id).lean();
    if (!assignment) return jsonError("Assignment not found.", 404);

    const student = await StudentModel.findById(auth.session.userId).lean();
    if (!student) return jsonError("Student profile not found.", 404);

    const body = await req.json();
    const mcqAnswers: number[] = Array.isArray(body?.mcqAnswers)
      ? body.mcqAnswers.map(Number)
      : [];
    const longAnswer = String(body?.longAnswer || "");
    const pdfFile = body?.pdfFile || null;
    const imageFiles = Array.isArray(body?.imageFiles) ? body.imageFiles : [];

    if (imageFiles.length > 30) {
      return jsonError("Maximum 30 images are allowed per assignment submission.");
    }

    let mcqScore = 0;
    if (assignment.mcqs && assignment.mcqs.length > 0) {
      assignment.mcqs.forEach((q, idx) => {
        if (mcqAnswers[idx] === q.correctIndex) {
          mcqScore += q.marks || 1;
        }
      });
    }

    const submission = await AssignmentSubmissionModel.findOneAndUpdate(
      { assignmentId: id, studentId: student._id },
      {
        assignmentId: id,
        studentId: student._id,
        studentName: student.name,
        studentClass: student.classLevel,
        studentStream: student.stream ?? null,
        studentMobile: student.mobile,
        mcqAnswers,
        mcqScore,
        longAnswer,
        pdfFile,
        imageFiles,
        status:
          assignment.allowedFormats.length === 1 &&
          assignment.allowedFormats[0] === "mcq"
            ? "graded"
            : "submitted",
        ...(assignment.allowedFormats.length === 1 &&
        assignment.allowedFormats[0] === "mcq"
          ? { marksAwarded: mcqScore }
          : {}),
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      submission: { ...submission.toObject(), id: String(submission._id) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
