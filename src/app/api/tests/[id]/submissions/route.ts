import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { TestModel } from "@/models/Test";
import { TestSubmissionModel } from "@/models/TestSubmission";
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
    const test = await TestModel.findById(id).lean();
    if (!test) return jsonError("Test not found.", 404);

    const submissions = await TestSubmissionModel.find({ testId: id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      test: { ...test, id: String(test._id) },
      submissions: submissions.map((s) => ({ ...s, id: String(s._id) })),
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
    const manualMarks = Number(body?.manualMarks);
    const teacherFeedback = String(body?.teacherFeedback || "");

    if (Number.isNaN(manualMarks) || manualMarks < 0) {
      return jsonError("Please enter valid marks.");
    }

    const sub = await TestSubmissionModel.findOneAndUpdate(
      { _id: submissionId, testId: id },
      {
        manualMarks,
        totalScore: manualMarks,
        teacherFeedback,
        status: "graded",
        gradedAt: new Date(),
      },
      { new: true }
    );

    if (!sub) return jsonError("Test submission not found.", 404);

    return NextResponse.json({
      success: true,
      submission: { ...sub.toObject(), id: String(sub._id) },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
