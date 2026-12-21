"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GraduationCap, Sparkles } from "lucide-react";

const DEFAULT_TIPS = [
  "Preparing your digital classroom...",
  "Syncing notes, homework & live chat...",
  "Almost ready for you...",
];

export function ClassroomLoader({
  title = "GyanSetu Tuition Hub",
  subtitle,
  accent = "indigo",
}: {
  title?: string;
  subtitle?: string;
  accent?: "indigo" | "amber";
}) {
  const [tipIdx, setTipIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTipIdx((prev) => (prev + 1) % DEFAULT_TIPS.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  const isAmber = accent === "amber";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-amber-50/40 px-4">
      <div className="relative flex flex-col items-center text-center max-w-xs w-full">
        {/* Expanding pulse rings */}
        <div className="relative flex items-center justify-center mb-6">
          <motion.span
            animate={{ scale: [1, 1.55, 1.7], opacity: [0.45, 0.15, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            className={`absolute h-20 w-20 rounded-3xl ${
              isAmber ? "bg-amber-400/40" : "bg-indigo-500/35"
            }`}
          />
          <motion.span
            animate={{ scale: [1, 1.32, 1.45], opacity: [0.55, 0.2, 0] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: "easeOut",
              delay: 0.45,
            }}
            className={`absolute h-20 w-20 rounded-3xl ${
              isAmber ? "bg-orange-400/30" : "bg-violet-500/30"
            }`}
          />

          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className={`relative flex h-18 w-18 items-center justify-center rounded-3xl shadow-xl ${
              isAmber
                ? "bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/30"
                : "bg-gradient-to-br from-indigo-600 to-violet-700 shadow-indigo-500/30"
            } text-white`}
          >
            <GraduationCap className="h-9 w-9" />
            <motion.span
              animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.15, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </motion.span>
          </motion.div>
        </div>

        <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
          {title}
        </h2>

        <div className="h-5 mt-1 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={subtitle || tipIdx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22 }}
              className="text-xs font-semibold text-slate-500"
            >
              {subtitle || DEFAULT_TIPS[tipIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Sleek animated shimmer progress bar */}
        <div className="mt-5 h-1.5 w-52 overflow-hidden rounded-full bg-slate-200">
          <motion.div
            animate={{ x: ["-100%", "140%"] }}
            transition={{ duration: 1.35, repeat: Infinity, ease: "easeInOut" }}
            className={`h-full w-1/2 rounded-full ${
              isAmber
                ? "bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400"
                : "bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500"
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  const rows = [
    { right: false, w: "w-56", h: "h-14" },
    { right: true, w: "w-48", h: "h-12" },
    { right: false, w: "w-64", h: "h-20" },
    { right: true, w: "w-44", h: "h-12" },
  ];

  return (
    <div className="space-y-4 py-2">
      {rows.map((row, idx) => (
        <div
          key={idx}
          className={`flex items-start gap-2.5 ${
            row.right ? "flex-row-reverse" : ""
          }`}
        >
          <div className="h-9 w-9 rounded-full bg-slate-200 animate-pulse shrink-0" />
          <div
            className={`${row.w} ${row.h} rounded-2xl animate-pulse ${
              row.right ? "bg-indigo-100" : "bg-slate-200/80"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

export function DotsLoader({ light = true }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.35, 1, 0.35], y: [0, -2, 0] }}
          transition={{
            duration: 0.9,
            repeat: Infinity,
            delay: i * 0.16,
          }}
          className={`h-1.5 w-1.5 rounded-full ${
            light ? "bg-white" : "bg-indigo-600"
          }`}
        />
      ))}
    </span>
  );
}
