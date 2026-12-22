"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Check,
  GraduationCap,
  UserPlus,
  Phone,
  User,
  Lock,
  ArrowRight,
  AlertCircle,
  School,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AvatarCropperModal } from "@/components/AvatarCropperModal";
import { DotsLoader } from "@/components/ui/Loaders";
import { CLASS_LEVELS, STREAMS } from "@/lib/constants";
import { siteConfig } from "@/lib/site-config";

export default function StudentRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [classLevel, setClassLevel] = useState<number | null>(null);
  const [stream, setStream] = useState<string>("");
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCropSource(String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please write your full name.");
      return;
    }
    if (!classLevel) {
      setError("Please tick your Class (6 to 12).");
      return;
    }
    if ((classLevel === 11 || classLevel === 12) && !stream) {
      setError("Please select your Stream (Science, Arts, or Commerce).");
      return;
    }
    if (mobile.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit Mobile Number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/student-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          schoolName: schoolName.trim(),
          classLevel,
          stream: classLevel >= 11 ? stream : null,
          mobile,
          pin: pin.trim() || "1234",
          avatar: avatarPreview,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      router.push("/student");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 py-8 sm:py-12 px-4">
        <div className="mx-auto max-w-2xl">
          {/* Bilingual First-Time Invitation Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-indigo-50 p-5 sm:p-6 shadow-sm"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-2">
              <GraduationCap className="h-4 w-4 text-indigo-600" />
              Message from Your Academic Coach
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {siteConfig.inviteMessage.englishTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-700">
              {siteConfig.inviteMessage.englishBody}
            </p>
            <div className="mt-3 rounded-2xl bg-indigo-900/5 p-3.5 border border-indigo-100">
              <p className="text-sm font-bold text-indigo-950">
                {siteConfig.inviteMessage.assameseTitle}
              </p>
              <p className="mt-0.5 text-sm text-indigo-900">
                {siteConfig.inviteMessage.assameseBody}
              </p>
            </div>
          </motion.div>

          {/* Registration Form */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSubmit}
            className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-lg shadow-slate-200/60 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Student Registration
                </h2>
                <p className="text-sm text-slate-500">
                  Takes less than 30 seconds • Very simple
                </p>
              </div>

              {/* Photo Upload + Crop Trigger */}
              <div className="flex items-center gap-3">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-indigo-200 bg-indigo-50 flex items-center justify-center shrink-0">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Student Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-7 w-7 text-indigo-400" />
                  )}
                </div>
                <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors">
                  <Camera className="h-4 w-4" />
                  {avatarPreview ? "Change / Crop Photo" : "Upload Photo (Crop)"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImagePick}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Name & School Name */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  1. Student Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  School / College Name
                </label>
                <div className="relative">
                  <School className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Enter your School or College name"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            </div>

            {/* Class Checkbox Grid 6 to 12 */}
            <div className="space-y-2.5">
              <label className="block text-sm font-bold text-slate-800">
                2. Select Your Class (6 to 12) *
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
                {CLASS_LEVELS.map((cls) => {
                  const selected = classLevel === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => {
                        setClassLevel(cls);
                        if (cls < 11) setStream("");
                      }}
                      className={`flex flex-col items-center justify-center rounded-2xl border-2 py-3 px-2 transition-all ${
                        selected
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/25 scale-[1.03]"
                          : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50"
                      }`}
                    >
                      <span className="flex items-center gap-1 text-xs font-bold">
                        <span
                          className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                            selected
                              ? "border-white bg-white text-indigo-600"
                              : "border-slate-300 bg-slate-50"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        Class
                      </span>
                      <span className="mt-1 text-lg font-extrabold">{cls}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Conditional Stream Checkboxes for Class 11 & 12 */}
            <AnimatePresence>
              {(classLevel === 11 || classLevel === 12) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-2.5">
                    <label className="block text-sm font-bold text-indigo-950">
                      Select Your Stream (Class {classLevel}) *
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {STREAMS.map((st) => {
                        const checked = stream === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setStream(st)}
                            className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 px-3 text-sm font-bold transition-all ${
                              checked
                                ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                                : "border-white bg-white text-slate-700 hover:border-indigo-300"
                            }`}
                          >
                            <span
                              className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                                checked
                                  ? "border-white bg-white text-indigo-600"
                                  : "border-slate-300"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Mobile & Simple PIN */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  3. Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="10-digit WhatsApp / Mobile"
                    maxLength={14}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800">
                  4. Create Simple 4-Digit PIN
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="e.g. 1234 (Default: 1234)"
                    maxLength={12}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Remember this easy PIN for next login (if left blank, PIN is 1234).
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-4 text-base font-extrabold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700 transition-all disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span>Creating Your Account</span>
                  <DotsLoader light />
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5" />
                  <span>Complete Registration</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already registered?{" "}
              <Link
                href="/login"
                className="font-bold text-indigo-600 hover:underline"
              >
                Click here to Login
              </Link>
            </p>
          </motion.form>
        </div>
      </main>

      <Footer />

      <AvatarCropperModal
        imageSrc={cropSource}
        onCancel={() => setCropSource(null)}
        onComplete={(cropped) => {
          setAvatarPreview(cropped);
          setCropSource(null);
        }}
      />
    </div>
  );
}
