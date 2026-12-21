import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { TestModel } from "@/models/Test";
import { TestSubmissionModel } from "@/models/TestSubmission";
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
    const test = await TestModel.findById(id).lean();
    if (!test) return jsonError("Test not found.", 404);

    const existing = await TestSubmissionModel.findOne({
      testId: id,
      studentId: auth.session.userId,
    }).lean();
    if (existing) {
      return jsonError("You have already submitted this test.", 409);
    }

    const student = await StudentModel.findById(auth.session.userId).lean();
    if (!student) return jsonError("Student profile not found.", 404);

    const body = await req.json();
    const mcqAnswers: number[] = Array.isArray(body?.mcqAnswers)
      ? body.mcqAnswers.map(Number)
      : [];
    const subjectiveAnswers = Array.isArray(body?.subjectiveAnswers)
      ? body.subjectiveAnswers
      : [];
    const answerPdf = body?.answerPdf || null;
    const answerImages = Array.isArray(body?.answerImages)
      ? body.answerImages
      : [];

    let mcqScore = 0;
    let mcqTotalMarks = 0;
    if (test.mcqs && test.mcqs.length > 0) {
      test.mcqs.forEach((q, idx) => {
        const marks = q.marks || 1;
        mcqTotalMarks += marks;
        if (mcqAnswers[idx] === q.correctIndex) {
          mcqScore += marks;
        }
      });
    }

    const isPureMcq = test.testFormat === "mcq";

    const submission = await TestSubmissionModel.create({
      testId: id,
      studentId: student._id,
      studentName: student.name,
      studentClass: student.classLevel,
      studentStream: student.stream ?? null,
      studentMobile: student.mobile,
      mcqAnswers,
      mcqScore,
      mcqTotalMarks,
      subjectiveAnswers,
      answerPdf,
      answerImages,
      manualMarks: isPureMcq ? mcqScore : null,
      totalScore: isPureMcq ? mcqScore : 0,
      status: isPureMcq ? "auto_graded" : "pending_review",
      gradedAt: isPureMcq ? new Date() : null,
    });

    return NextResponse.json({
      success: true,
      submission: { ...submission.toObject(), id: String(submission._id) },
      mcqsWithKey: test.mcqs,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
