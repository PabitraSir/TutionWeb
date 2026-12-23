"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquareHeart,
  Clock,
  ExternalLink,
  X,
  Send,
  CheckCircle2,
} from "lucide-react";
import {
  FEEDBACK_FORM_EMBED_URL,
  FEEDBACK_FORM_URL,
  createSnoozeScheduleState,
  evaluateFeedbackSchedule,
  getFeedbackStorageKey,
} from "@/lib/feedback-schedule";

interface FeedbackPopupProps {
  role: "student" | "admin";
  userId: string;
  userName?: string;
  enabled?: boolean;
}

/**
 * Invisible-trigger feedback prompt that automatically pops up once every
 * 3 days inside Student and Admin dashboards with "Give Feedback" or "Later".
 */
export function FeedbackPopup({
  role,
  userId,
  userName,
  enabled = true,
}: FeedbackPopupProps) {
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"prompt" | "form">("prompt");
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    if (!enabled || !userId || typeof window === "undefined") return;

    const key = getFeedbackStorageKey(role, userId);
    const now = Date.now();
    const { shouldShow, nextState } = evaluateFeedbackSchedule(
      window.localStorage.getItem(key),
      now
    );

    try {
      window.localStorage.setItem(key, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota errors
    }

    if (!shouldShow) return;

    const timer = window.setTimeout(() => {
      setViewMode("prompt");
      setIframeLoaded(false);
      setOpen(true);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [enabled, role, userId]);

  const scheduleNextThreeDays = () => {
    if (typeof window === "undefined" || !userId) return;
    try {
      const key = getFeedbackStorageKey(role, userId);
      window.localStorage.setItem(
        key,
        JSON.stringify(createSnoozeScheduleState(Date.now()))
      );
    } catch {
      // Ignore storage errors
    }
  };

  const handleLater = () => {
    scheduleNextThreeDays();
    setOpen(false);
  };

  const handleOpenForm = () => {
    scheduleNextThreeDays();
    setIframeLoaded(false);
    setViewMode("form");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 sm:p-5 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`w-full overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-200 ${
              viewMode === "form" ? "max-w-2xl" : "max-w-md"
            }`}
          >
            {viewMode === "prompt" ? (
              <div>
                <div className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 px-6 pt-6 pb-7 text-white">
                  <button
                    type="button"
                    onClick={handleLater}
                    aria-label="Close feedback prompt"
                    className="absolute right-4 top-4 rounded-xl p-1.5 text-white/80 hover:bg-white/15 hover:text-white transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>

                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs mb-3">
                    <MessageSquareHeart className="h-6 w-6 text-amber-300" />
                  </div>

                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-200">
                    Quick Experience Check-In
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold leading-snug">
                    {role === "admin"
                      ? `Namaste${userName ? `, ${userName}` : ""}! How is the platform working?`
                      : `Hi${userName ? ` ${userName}` : ""}! Enjoying your classes here?`}
                  </h3>
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
                    <p>
                      Share your honest feedback in just 30 seconds. Your
                      suggestions help us make Notes, Homework, Online Tests, and
                      Class Discussions even better!
                    </p>
                    <p className="rounded-2xl bg-indigo-50/80 border border-indigo-100 px-3.5 py-2.5 text-xs font-semibold text-indigo-900">
                      আপোনাৰ মূল্যৱান মতামত আমাক ৱেবছাইটটো অধিক উন্নত কৰাত সহায়
                      কৰিব।
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenForm}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-indigo-500/20 hover:from-indigo-700 hover:to-violet-700 transition-all"
                    >
                      <Send className="h-4 w-4" />
                      Give Feedback
                    </button>
                    <button
                      type="button"
                      onClick={handleLater}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                      <Clock className="h-4 w-4 text-slate-500" />
                      Later
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-[82vh] max-h-[680px]">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                      <MessageSquareHeart className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                        Share Your Feedback
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Submit directly below or open in a new tab
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={FEEDBACK_FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Tab
                    </a>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </button>
                  </div>
                </div>

                <div className="relative flex-1 bg-slate-50">
                  {!iframeLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/90 z-10">
                      <div className="h-1.5 w-44 overflow-hidden rounded-full bg-slate-200">
                        <motion.div
                          animate={{ x: ["-100%", "140%"] }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="h-full w-1/2 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500"
                        />
                      </div>
                      <p className="text-xs font-bold text-slate-500">
                        Loading feedback form...
                      </p>
                    </div>
                  )}
                  <iframe
                    src={FEEDBACK_FORM_EMBED_URL}
                    title="Platform Feedback Form"
                    onLoad={() => setIframeLoaded(true)}
                    className="h-full w-full border-0"
                  />
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
