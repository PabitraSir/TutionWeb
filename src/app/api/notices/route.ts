import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { NoticeModel } from "@/models/Notice";
import { broadcastStudentNotification } from "@/lib/push";
import { CLASS_LEVELS } from "@/lib/constants";
import {
  getStudentClassFilter,
  handleApiError,
  jsonError,
  requireAdmin,
  requireAnyUser,
} from "@/lib/api-helpers";

export async function GET() {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    await connectDB();

    let query: Record<string, unknown> = {};
    if (auth.session.role === "student") {
      const { contentFilter } = await getStudentClassFilter(auth.session);
      query = { ...contentFilter };
    }

    const notices = await NoticeModel.find(query)
      .sort({ isPinned: -1, createdAt: -1 })
      .lean();

    return NextResponse.json({
      notices: notices.map((n) => ({
        ...n,
        id: String(n._id),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const body = await req.json();

    const title = String(body?.title || "").trim();
    const message = String(body?.message || "").trim();
    const priority = ["normal", "important", "urgent"].includes(body?.priority)
      ? body.priority
      : "normal";
    const isPinned = Boolean(body?.isPinned);
    let classes: number[] = Array.isArray(body?.classes)
      ? body.classes.map(Number).filter((c: number) => c >= 6 && c <= 12)
      : [];
    if (classes.length === 0) {
      classes = [...CLASS_LEVELS];
    }
    const streams: string[] = Array.isArray(body?.streams) ? body.streams : [];
    const attachment = body?.attachment || null;

    if (!title) return jsonError("Please enter a Notice title.");
    if (!message) return jsonError("Please write the Notice message.");

    const notice = await NoticeModel.create({
      title,
      message,
      priority,
      isPinned,
      classes,
      streams,
      attachment,
    });

    const notifyResult = await broadcastStudentNotification({
      title: `Notice: ${title}`,
      message: message.slice(0, 140),
      type: "announcement",
      targetClasses: classes,
      targetStreams: streams,
      refId: String(notice._id),
      refUrl: "/student?tab=notices",
    });

    return NextResponse.json(
      {
        success: true,
        notice: { ...notice.toObject(), id: String(notice._id) },
        pushSent: notifyResult.pushSent,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
