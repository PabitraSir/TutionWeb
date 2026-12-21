"use client";

import { useState } from "react";
import { GraduationCap, CheckCircle2, Languages, Sparkles } from "lucide-react";
import { ADMIN_TRAINING_SECTIONS } from "@/lib/admin-training-data";

export function AdminTrainingHub() {
  const [lang, setLang] = useState<"both" | "en" | "as">("both");

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-xs font-bold text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              Academic Coach Training Guide (Assamese &amp; English)
            </span>
            <h2 className="text-2xl font-extrabold">
              How to Keep Every Student Active &amp; Motivated Daily
            </h2>
            <p className="text-sm text-indigo-100 max-w-2xl">
              ছাত্ৰ-ছাত্ৰীক ৱেবছাইটত দৈনিক সক্ৰিয় ৰাখিবলৈ আৰু অতিৰিক্ত সহায়ৰ প্ৰয়োজন থকা
              ছাত্ৰ-ছাত্ৰীক আগুৱাই নিবলৈ একাডেমিক ক&apos;চৰ বাবে বিশেষ প্ৰশিক্ষণ নিৰ্দেশনা।
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-2xl bg-white/10 p-1.5 shrink-0">
            <Languages className="h-4 w-4 ml-2 text-amber-300" />
            {(
              [
                { id: "both", label: "English + অসমীয়া" },
                { id: "en", label: "English" },
                { id: "as", label: "অসমীয়া" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  lang === opt.id
                    ? "bg-white text-indigo-900"
                    : "text-white hover:bg-white/10"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {ADMIN_TRAINING_SECTIONS.map((sec) => (
          <div
            key={sec.id}
            className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
                <GraduationCap className="h-3.5 w-3.5" />
                {sec.badge}
              </span>
              {(lang === "both" || lang === "en") && (
                <h3 className="text-xl font-extrabold text-slate-900">
                  {sec.titleEn}
                </h3>
              )}
              {(lang === "both" || lang === "as") && (
                <h4 className="text-lg font-extrabold text-indigo-800">
                  {sec.titleAs}
                </h4>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {(lang === "both" || lang === "en") && (
                <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 border border-slate-100">
                  {sec.summaryEn}
                </p>
              )}
              {(lang === "both" || lang === "as") && (
                <p className="rounded-2xl bg-indigo-50/70 p-4 text-sm font-medium text-indigo-950 border border-indigo-100">
                  {sec.summaryAs}
                </p>
              )}
            </div>

            <div className="space-y-3">
              {sec.points.map((pt, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    {(lang === "both" || lang === "en") && (
                      <p className="text-sm font-semibold text-slate-800">
                        {pt.en}
                      </p>
                    )}
                    {(lang === "both" || lang === "as") && (
                      <p className="text-sm font-medium text-indigo-800">
                        {pt.as}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
