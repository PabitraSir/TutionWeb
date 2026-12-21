import webpush from "web-push";
import { connectDB } from "@/lib/mongodb";
import { PushSubscriptionModel } from "@/models/PushSubscription";
import { NotificationModel } from "@/models/Notification";

let vapidConfigured = false;

export function isWebPushConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
  );
}

function ensureVapidConfigured() {
  if (vapidConfigured) return true;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  const subject = process.env.VAPID_SUBJECT || "mailto:tuitionsir@example.com";
  webpush.setVapidDetails(subject, pub, priv);
  vapidConfigured = true;
  return true;
}

export interface BroadcastParams {
  title: string;
  message: string;
  type: "note" | "assignment" | "test" | "announcement";
  targetClasses: number[];
  targetStreams?: string[];
  refId?: string;
  refUrl?: string;
}

/**
 * Saves an in-app notification record and fires mobile Web Push alerts
 * to all subscribed students matching the target classes/streams.
 */
export async function broadcastStudentNotification(params: BroadcastParams) {
  await connectDB();

  const notification = await NotificationModel.create({
    title: params.title,
    message: params.message,
    type: params.type,
    targetClasses: params.targetClasses,
    targetStreams: params.targetStreams ?? [],
    refId: params.refId ?? "",
    refUrl: params.refUrl ?? "/student",
    readByStudentIds: [],
  });

  if (!ensureVapidConfigured()) {
    return { notification, pushSent: 0, pushSkipped: true };
  }

  const query: Record<string, unknown> = {
    classLevel: { $in: params.targetClasses },
  };
  if (params.targetStreams && params.targetStreams.length > 0) {
    query.$or = [
      { classLevel: { $lte: 10 } },
      { stream: { $in: params.targetStreams } },
      { stream: null },
    ];
  }

  const subscriptions = await PushSubscriptionModel.find(query).lean();
  const payload = JSON.stringify({
    title: params.title,
    body: params.message,
    url: params.refUrl || "/student",
    tag: `${params.type}-${params.refId || Date.now()}`,
  });

  let pushSent = 0;
  const staleIds: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          sub.subscription as webpush.PushSubscription,
          payload
        );
        pushSent += 1;
      } catch (err: unknown) {
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          staleIds.push(String(sub._id));
        }
      }
    })
  );

  if (staleIds.length > 0) {
    await PushSubscriptionModel.deleteMany({ _id: { $in: staleIds } });
  }

  return { notification, pushSent, pushSkipped: false };
}
