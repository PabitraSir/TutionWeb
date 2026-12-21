"use client";

import { useState, useEffect } from "react";
import { BellRing, CheckCircle2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function syncPushSubscription() {
  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!vapidPublicKey || !("PushManager" in window)) return;

  let sub = await registration.pushManager.getSubscription();
  if (!sub) {
    sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }

  await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  });
}

export function PushPermissionBanner() {
  const [status, setStatus] = useState<
    "idle" | "supported" | "granted" | "dismissed"
  >("idle");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function init() {
      if (
        typeof window === "undefined" ||
        !("serviceWorker" in navigator) ||
        !("Notification" in window)
      ) {
        return;
      }

      if (Notification.permission === "granted") {
        if (active) setStatus("granted");
        await syncPushSubscription().catch(() => {});
      } else if (Notification.permission === "default") {
        if (active) setStatus("supported");
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const handleEnable = async () => {
    setLoading(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        await syncPushSubscription();
        setStatus("granted");
      } else {
        setStatus("dismissed");
      }
    } catch {
      setStatus("dismissed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {status === "supported" && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-amber-50 p-4 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-indigo-600 p-2.5 text-white shrink-0">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Get Instant Mobile Alerts for Notes &amp; Homework!
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                নতুন নোটছ বা হোমৱৰ্ক দিলে আপোনাৰ মোবাইলত লগে লগে জাননী পাবলৈ{" "}
                <strong>Allow Notifications</strong> টিপক।
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={handleEnable}
              disabled={loading}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 transition-colors disabled:opacity-60"
            >
              {loading ? "Enabling..." : "Enable Mobile Alerts"}
            </button>
            <button
              type="button"
              onClick={() => setStatus("dismissed")}
              aria-label="Dismiss"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
      {status === "granted" && (
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Mobile Notifications Active
        </div>
      )}
    </AnimatePresence>
  );
}
