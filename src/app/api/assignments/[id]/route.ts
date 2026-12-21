import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AssignmentModel } from "@/models/Assignment";
import { AssignmentSubmissionModel } from "@/models/AssignmentSubmission";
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
    const deleted = await AssignmentModel.findByIdAndDelete(id);
    if (!deleted) return jsonError("Assignment not found.", 404);

    await AssignmentSubmissionModel.deleteMany({ assignmentId: id });
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
