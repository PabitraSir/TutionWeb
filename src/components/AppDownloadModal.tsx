"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Smartphone, X, CheckCircle2, Sparkles } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function AppDownloadButton({
  apkUrl,
  apkVersion = "v1.0",
  variant = "hero",
}: {
  apkUrl?: string;
  apkVersion?: string;
  variant?: "hero" | "compact";
}) {
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const hasApk = Boolean(apkUrl && apkUrl.trim().length > 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "hero"
            ? "inline-flex items-center gap-2 rounded-2xl border border-emerald-300 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
            : "inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
        }
      >
        <Download className="h-4 w-4 shrink-0" />
        Download App (APK)
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                    <Smartphone className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Install Tuition Mobile App
                    </h3>
                    <p className="text-xs text-slate-500">
                      Fast mobile access &amp; instant notifications
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {hasApk && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-emerald-950">
                      Android APK Package Ready
                    </span>
                    <span className="rounded-full bg-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                      {apkVersion}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800">
                    Download and install the Android `.apk` directly on your phone.
                  </p>
                  <a
                    href={apkUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" />
                    Download Android APK
                  </a>
                </div>
              )}

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  1-Tap Instant Mobile App (No Storage Needed)
                </div>
                {installed ? (
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                    <CheckCircle2 className="h-5 w-5" />
                    App installed on your device!
                  </div>
                ) : deferredPrompt ? (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-extrabold text-white hover:bg-indigo-700"
                  >
                    <Smartphone className="h-4 w-4" />
                    Install App Now (1-Tap)
                  </button>
                ) : (
                  <div className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                    <p>
                      <strong>On Android Chrome:</strong> Tap the browser{" "}
                      <strong>⋮ menu</strong> (top-right) and select{" "}
                      <strong>&ldquo;Install app&rdquo;</strong> or{" "}
                      <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                    </p>
                    <p>
                      <strong>On iPhone Safari:</strong> Tap{" "}
                      <strong>Share</strong> →{" "}
                      <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                    </p>
                  </div>
                )}
              </div>

              {!hasApk && (
                <p className="text-[11px] text-center text-slate-500">
                  Note for Academic Coach: You can upload or attach a custom{" "}
                  <code>.apk</code> file anytime from{" "}
                  <strong>Admin → Site, Ads &amp; APK</strong>.
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
