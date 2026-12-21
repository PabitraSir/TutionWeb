import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DiscussionMessageModel } from "@/models/DiscussionMessage";
import { handleApiError, jsonError, requireAnyUser } from "@/lib/api-helpers";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    await connectDB();
    const { id } = await context.params;
    const msg = await DiscussionMessageModel.findById(id);
    if (!msg) return jsonError("Message not found.", 404);

    if (
      auth.session.role !== "admin" &&
      msg.senderId !== auth.session.userId
    ) {
      return jsonError("You can only delete your own messages.", 403);
    }

    await DiscussionMessageModel.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
