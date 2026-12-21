"use client";

import { useState } from "react";
import {
  User,
  MessageCircle,
  Pencil,
  Camera,
  Check,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  School,
  Lock,
} from "lucide-react";
import { AvatarCropperModal } from "@/components/AvatarCropperModal";
import { AppDownloadButton } from "@/components/AppDownloadModal";
import { CLASS_LEVELS, STREAMS } from "@/lib/constants";
import { siteConfig } from "@/lib/site-config";

export interface StudentProfileUser {
  userId: string;
  role: "student" | "admin";
  name: string;
  schoolName?: string;
  classLevel: number;
  stream?: string | null;
  mobile: string;
  avatar?: string;
}

export function StudentProfilePanel({
  user,
  waCoach,
  isPreview,
  apkUrl,
  apkVersion,
  onUpdated,
}: {
  user: StudentProfileUser;
  waCoach: string;
  isPreview: boolean;
  apkUrl?: string;
  apkVersion?: string;
  onUpdated: (updated: StudentProfileUser) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [schoolName, setSchoolName] = useState(user.schoolName || "");
  const [classLevel, setClassLevel] = useState<number>(user.classLevel);
  const [stream, setStream] = useState<string>(user.stream || "");
  const [avatar, setAvatar] = useState<string>(user.avatar || "");
  const [newPin, setNewPin] = useState("");
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedBanner, setSavedBanner] = useState(false);

  const handleOpenEdit = () => {
    setName(user.name);
    setSchoolName(user.schoolName || "");
    setClassLevel(user.classLevel);
    setStream(user.stream || "");
    setAvatar(user.avatar || "");
    setNewPin("");
    setError("");
    setEditing(true);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSource(String(reader.result));
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if ((classLevel === 11 || classLevel === 12) && !stream) {
      setError("Please select your Stream (Science, Arts, or Commerce).");
      return;
    }

    if (isPreview) {
      onUpdated({
        ...user,
        name: name.trim(),
        schoolName: schoolName.trim(),
        classLevel,
        stream: classLevel >= 11 ? stream : null,
        avatar,
      });
      setEditing(false);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3000);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/student-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          schoolName: schoolName.trim(),
          classLevel,
          stream: classLevel >= 11 ? stream : null,
          avatar,
          newPin: newPin.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update profile.");
        return;
      }
      onUpdated(data.user);
      setEditing(false);
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 3500);
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Profile updated successfully!</span>
        </div>
      )}

      {!editing ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-indigo-200 bg-indigo-50 flex items-center justify-center shrink-0">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-10 w-10 text-indigo-400" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {user.name}
                </h2>
                <p className="text-sm font-bold text-indigo-700">
                  Class {user.classLevel}
                  {user.stream ? ` (${user.stream})` : ""}
                </p>
                {user.schoolName && (
                  <p className="text-xs font-semibold text-slate-700 mt-0.5">
                    School/College: {user.schoolName}
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-0.5">
                  Mobile: {user.mobile}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenEdit}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </button>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1.5">
            <p className="text-sm font-bold text-amber-900">
              Daily Tip for Success
            </p>
            <p className="text-xs text-amber-800 leading-relaxed">
              Open this portal for just 15 minutes every evening, revise
              today&apos;s Notes, and submit Homework photos regularly. If
              anything feels hard, message your Academic Coach on WhatsApp!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={waCoach}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[200px] flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 px-4 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-5 w-5" />
              Message Academic Coach ({siteConfig.whatsappDisplay})
            </a>
            <AppDownloadButton
              apkUrl={apkUrl}
              apkVersion={apkVersion}
              variant="compact"
            />
          </div>
        </>
      ) : (
        <form onSubmit={handleSave} className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              Edit Your Profile
            </h2>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-bold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Photo with Crop */}
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-indigo-200 bg-indigo-50 flex items-center justify-center shrink-0">
              {avatar ? (
                <img
                  src={avatar}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-7 w-7 text-indigo-400" />
              )}
            </div>
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
              <Camera className="h-4 w-4" />
              {avatar ? "Change / Crop Photo" : "Upload Photo (Crop)"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                School / College Name
              </label>
              <div className="relative">
                <School className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="Enter School / College"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-medium focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Class Selection */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Class (6 to 12) *
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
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
                    className={`rounded-xl border-2 py-2 text-xs font-extrabold transition-all ${
                      selected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    Class {cls}
                  </button>
                );
              })}
            </div>
          </div>

          {(classLevel === 11 || classLevel === 12) && (
            <div className="space-y-2 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-3">
              <label className="block text-xs font-bold text-indigo-950">
                Select Stream (Class {classLevel}) *
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STREAMS.map((st) => {
                  const checked = stream === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStream(st)}
                      className={`inline-flex items-center justify-center gap-1 rounded-xl border-2 py-2 text-xs font-bold ${
                        checked
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-white bg-white text-slate-700"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Change 4-Digit PIN (Optional)
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                inputMode="numeric"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Leave blank to keep existing PIN"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm font-medium focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-sm font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      )}

      <AvatarCropperModal
        imageSrc={cropSource}
        onCancel={() => setCropSource(null)}
        onComplete={(cropped) => {
          setAvatar(cropped);
          setCropSource(null);
        }}
      />
    </div>
  );
}
