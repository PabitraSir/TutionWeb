import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { PushSubscriptionModel } from "@/models/PushSubscription";
import {
  getStudentClassFilter,
  handleApiError,
  jsonError,
  requireStudent,
} from "@/lib/api-helpers";

export async function POST(req: Request) {
  try {
    const auth = await requireStudent();
    if (auth.error) return auth.error;

    await connectDB();
    const body = await req.json();
    const subscription = body?.subscription;

    if (!subscription || typeof subscription.endpoint !== "string") {
      return jsonError("Invalid push subscription payload.");
    }

    const { classLevel, stream } = await getStudentClassFilter(auth.session);

    await PushSubscriptionModel.findOneAndUpdate(
      { endpoint: subscription.endpoint },
      {
        studentId: auth.session.userId,
        classLevel,
        stream,
        endpoint: subscription.endpoint,
        subscription,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
