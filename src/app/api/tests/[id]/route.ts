import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { TestModel } from "@/models/Test";
import { TestSubmissionModel } from "@/models/TestSubmission";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const { id } = await context.params;
    const deleted = await TestModel.findByIdAndDelete(id);
    if (!deleted) return jsonError("Test not found.", 404);

    await TestSubmissionModel.deleteMany({ testId: id });
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
