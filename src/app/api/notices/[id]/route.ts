import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { NoticeModel } from "@/models/Notice";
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
    const deleted = await NoticeModel.findByIdAndDelete(id);
    if (!deleted) return jsonError("Notice not found.", 404);

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
