"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/constants";
import { MessageCircle, Phone, Send, MapPin, Clock } from "lucide-react";

export default function ContactPage() {
  const [studentName, setStudentName] = useState("");
  const [studentClass, setStudentClass] = useState("Class 10");
  const [message, setMessage] = useState("");

  const directWa = buildWhatsAppUrl(
    siteConfig.whatsappNumberRaw,
    "Hello Academic Coach, I want to contact you regarding Tuition Classes."
  );

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const compiled = `Hello Academic Coach,\nName: ${studentName || "Student"}\nClass: ${studentClass}\nMessage: ${message}`;
    window.open(
      buildWhatsAppUrl(siteConfig.whatsappNumberRaw, compiled),
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
            <div>
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Direct Support
              </span>
              <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
                Contact Academic Coach
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Have any doubt in Notes, Assignment, or need help with Student
                Registration? Reach out directly on WhatsApp or Phone.
              </p>
            </div>

            <div className="space-y-4">
              <a
                href={directWa}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 hover:bg-emerald-100 transition-colors"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-white shrink-0">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    WhatsApp Number
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {siteConfig.whatsappDisplay}
                  </p>
                  <p className="text-xs text-emerald-700">
                    Tap here to chat on WhatsApp
                  </p>
                </div>
              </a>

              <a
                href={`tel:+${siteConfig.whatsappNumberRaw}`}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 hover:bg-slate-100 transition-colors"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shrink-0">
                  <Phone className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Phone Call
                  </p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {siteConfig.whatsappDisplay}
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white shrink-0">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Doubt &amp; Support Hours
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    Monday – Saturday • 7:00 AM to 9:00 PM
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600 text-white shrink-0">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Classes Covered
                  </p>
                  <p className="text-sm font-bold text-slate-900">
                    Class 6 to 10 &amp; HS 11–12 (Science, Arts, Commerce)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick WhatsApp Message Form */}
          <form
            onSubmit={handleSendWhatsApp}
            className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-5"
          >
            <h2 className="text-xl font-extrabold text-slate-900">
              Send Quick Message to Academic Coach
            </h2>
            <p className="text-xs text-slate-500">
              Fill this simple form and it will open directly in your Coach&apos;s WhatsApp.
            </p>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700">
                Your Name
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700">
                Your Class
              </label>
              <select
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                  <option key={c} value={`Class ${c}`}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-bold text-slate-700">
                Message / Doubt
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your question or message here..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <Send className="h-4 w-4" />
              Send via WhatsApp
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
