import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { NotificationModel } from "@/models/Notification";
import {
  getStudentClassFilter,
  handleApiError,
  requireStudent,
} from "@/lib/api-helpers";

export async function GET() {
  try {
    const auth = await requireStudent();
    if (auth.error) return auth.error;

    await connectDB();

    const { notificationFilter } = await getStudentClassFilter(auth.session);

    const notifications = await NotificationModel.find(notificationFilter)
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const studentId = auth.session.userId;
    const formatted = notifications.map((n) => ({
      id: String(n._id),
      title: n.title,
      message: n.message,
      type: n.type,
      refId: n.refId,
      refUrl: n.refUrl,
      createdAt: n.createdAt,
      isRead: Array.isArray(n.readByStudentIds)
        ? n.readByStudentIds.includes(studentId)
        : false,
    }));

    return NextResponse.json({
      notifications: formatted,
      unreadCount: formatted.filter((n) => !n.isRead).length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH() {
  try {
    const auth = await requireStudent();
    if (auth.error) return auth.error;

    await connectDB();

    const { notificationFilter } = await getStudentClassFilter(auth.session);
    await NotificationModel.updateMany(notificationFilter, {
      $addToSet: { readByStudentIds: auth.session.userId },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
