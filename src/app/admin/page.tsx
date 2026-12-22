"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardCheck,
  Award,
  Users,
  GraduationCap,
  Settings,
  LogOut,
  Database,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Megaphone,
  Upload,
  MessageSquare,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DiscussionRoom } from "@/components/DiscussionRoom";
import { ClassroomLoader, DotsLoader } from "@/components/ui/Loaders";
import { NotesManager } from "@/components/admin/NotesManager";
import {
  AssignmentsManager,
  type AdminAssignment,
} from "@/components/admin/AssignmentsManager";
import { TestsManager, type AdminTest } from "@/components/admin/TestsManager";
import {
  StudentsManager,
  type RegisteredStudent,
} from "@/components/admin/StudentsManager";
import {
  NoticesManager,
  type NoticeItem,
} from "@/components/admin/NoticesManager";
import { AdminTrainingHub } from "@/components/admin/AdminTrainingHub";
import type { NoteItem } from "@/components/student/NoteViewerModal";
import { siteConfig } from "@/lib/site-config";

type AdminTab =
  | "overview"
  | "notes"
  | "assignments"
  | "tests"
  | "notices"
  | "discussion"
  | "students"
  | "training"
  | "settings";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");

  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [tests, setTests] = useState<AdminTest[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [students, setStudents] = useState<RegisteredStudent[]>([]);
  const [health, setHealth] = useState<{
    dbConnected: boolean;
    webPushConfigured: boolean;
  }>({ dbConnected: true, webPushConfigured: false });

  // Site, AdSense & APK Settings
  const [siteName, setSiteName] = useState(siteConfig.name);
  const [tagline, setTagline] = useState(siteConfig.tagline);
  const [teacherName, setTeacherName] = useState(siteConfig.teacherName);
  const [adsenseEnabled, setAdsenseEnabled] = useState(false);
  const [adsensePubId, setAdsensePubId] = useState("");
  const [apkUrl, setApkUrl] = useState("");
  const [apkVersion, setApkVersion] = useState("v1.0");
  const [uploadingApk, setUploadingApk] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Admin Login Credentials (Username & Password)
  const [adminUsername, setAdminUsername] = useState("");
  const [hasCustomCreds, setHasCustomCreds] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [savingCreds, setSavingCreds] = useState(false);
  const [credsMessage, setCredsMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (!meData?.user || meData.user.role !== "admin") {
        router.replace("/login?role=admin");
        return;
      }

      const [nRes, aRes, tRes, notRes, sRes, hRes, setRes, credRes] =
        await Promise.all([
          fetch("/api/notes"),
          fetch("/api/assignments"),
          fetch("/api/tests"),
          fetch("/api/notices"),
          fetch("/api/students"),
          fetch("/api/health"),
          fetch("/api/settings"),
          fetch("/api/auth/admin-credentials"),
        ]);

      const [nData, aData, tData, notData, sData, hData, setData, credData] =
        await Promise.all([
          nRes.json(),
          aRes.json(),
          tRes.json(),
          notRes.json(),
          sRes.json(),
          hRes.json(),
          setRes.json(),
          credRes.json(),
        ]);

      setNotes(nData.notes || []);
      setAssignments(aData.assignments || []);
      setTests(tData.tests || []);
      setNotices(notData.notices || []);
      setStudents(sData.students || []);
      setHealth({
        dbConnected: Boolean(hData.dbConnected),
        webPushConfigured: Boolean(hData.webPushConfigured),
      });

      if (setData?.settings) {
        setSiteName(setData.settings.siteName || siteConfig.name);
        setTagline(setData.settings.tagline || siteConfig.tagline);
        setTeacherName(setData.settings.teacherName || siteConfig.teacherName);
        setAdsenseEnabled(Boolean(setData.settings.adsenseEnabled));
        setAdsensePubId(setData.settings.adsensePublisherId || "");
        setApkUrl(setData.settings.apkUrl || "");
        setApkVersion(setData.settings.apkVersion || "v1.0");
      }

      if (credData?.username) {
        setAdminUsername(credData.username);
        setNewUsername(credData.username);
        setHasCustomCreds(Boolean(credData.isCustom));
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login?role=admin");
  };

  const handleUploadApk = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingApk(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.file?.url) {
        setApkUrl(data.file.url);
      } else {
        alert(data.error || "APK upload failed. Use an external link if file is over 4 MB.");
      }
    } finally {
      setUploadingApk(false);
      e.target.value = "";
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(false);
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteName,
        tagline,
        teacherName,
        adsenseEnabled,
        adsensePublisherId: adsensePubId,
        apkUrl,
        apkVersion,
      }),
    });
    if (res.ok) {
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredsMessage(null);

    if (!currentPassword) {
      setCredsMessage({
        type: "error",
        text: "Please enter your current password first.",
      });
      return;
    }

    if (newPassword && newPassword !== confirmNewPassword) {
      setCredsMessage({
        type: "error",
        text: "New password and Confirm password do not match.",
      });
      return;
    }

    setSavingCreds(true);
    try {
      const res = await fetch("/api/auth/admin-credentials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newUsername: newUsername.trim().toLowerCase(),
          newPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setCredsMessage({
          type: "error",
          text: data.error || "Failed to update admin login credentials.",
        });
        return;
      }

      setAdminUsername(data.username);
      setNewUsername(data.username);
      setHasCustomCreds(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setCredsMessage({
        type: "success",
        text: data.passwordChanged
          ? `Username (${data.username}) & password updated! Use the new login next time.`
          : `Username updated to "${data.username}"! Use it next time you log in.`,
      });
    } catch {
      setCredsMessage({
        type: "error",
        text: "Network error while updating credentials.",
      });
    } finally {
      setSavingCreds(false);
    }
  };

  if (loading) {
    return (
      <ClassroomLoader
        accent="amber"
        title="Academic Coach Control Panel"
        subtitle="Syncing students, notes & class discussions..."
      />
    );
  }

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] =
    [
      { id: "overview", label: "Overview", icon: LayoutDashboard },
      { id: "notes", label: "Upload Notes", icon: BookOpen },
      { id: "assignments", label: "Homework", icon: ClipboardCheck },
      { id: "tests", label: "Tests & Marks", icon: Award },
      { id: "notices", label: "Notice Board", icon: Megaphone },
      { id: "discussion", label: "Discussion Group", icon: MessageSquare },
      { id: "students", label: "All Students", icon: Users },
      { id: "training", label: "Coach Training", icon: GraduationCap },
      { id: "settings", label: "Site, Ads & APK", icon: Settings },
    ];

  const pendingTests = tests.reduce(
    (sum, t) => sum + (t.pendingReviewCount || 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo siteName={siteName} href="/admin" />
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-200 px-3 py-0.5 text-xs font-extrabold text-amber-800">
              Academic Coach Admin
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {/* Navigation Ribbon */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 overflow-x-auto">
          <div className="flex items-center gap-1.5 pb-3 pt-1 min-w-max">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : item.id === "training"
                      ? "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {tab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Welcome Hero */}
            <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 p-6 sm:p-8 text-white shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    Welcome, {teacherName}
                  </span>
                  <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold">
                    Your Smart Tuition Command Center
                  </h1>
                  <p className="mt-1 text-sm text-indigo-100">
                    Upload notes, assign homework, evaluate tests, and guide your
                    students effortlessly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab("training")}
                  className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-900 hover:bg-amber-300 transition-colors shrink-0"
                >
                  <GraduationCap className="h-5 w-5" />
                  Open Coach Training (Assamese/Eng)
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <button
                type="button"
                onClick={() => setTab("students")}
                className="text-left rounded-3xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <Users className="h-7 w-7 text-indigo-600 mb-3" />
                <p className="text-3xl font-extrabold text-slate-900">
                  {students.length}
                </p>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Registered Students
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTab("notes")}
                className="text-left rounded-3xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <BookOpen className="h-7 w-7 text-emerald-600 mb-3" />
                <p className="text-3xl font-extrabold text-slate-900">
                  {notes.length}
                </p>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Uploaded Notes
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTab("assignments")}
                className="text-left rounded-3xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <ClipboardCheck className="h-7 w-7 text-amber-600 mb-3" />
                <p className="text-3xl font-extrabold text-slate-900">
                  {assignments.length}
                </p>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Active Homework Assignments
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTab("tests")}
                className="text-left rounded-3xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <Award className="h-7 w-7 text-violet-600 mb-3" />
                <p className="text-3xl font-extrabold text-slate-900">
                  {tests.length}
                </p>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Online Tests ({pendingTests} pending checking)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTab("notices")}
                className="text-left rounded-3xl border border-slate-200 bg-white p-5 hover:border-indigo-300 hover:shadow-md transition-all"
              >
                <Megaphone className="h-7 w-7 text-rose-600 mb-3" />
                <p className="text-3xl font-extrabold text-slate-900">
                  {notices.length}
                </p>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  Notice Board Posts
                </p>
              </button>
            </div>

            {/* System Health Status */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3">
                <Database
                  className={`h-6 w-6 ${
                    health.dbConnected ? "text-emerald-600" : "text-rose-600"
                  }`}
                />
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    MongoDB Database:{" "}
                    {health.dbConnected ? "Connected" : "Not Connected"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {health.dbConnected
                      ? "All student data, notes, and files save securely in MongoDB."
                      : "Set MONGODB_URI in .env.local or Vercel Environment Variables."}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3">
                {health.webPushConfigured ? (
                  <BellRing className="h-6 w-6 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-6 w-6 text-amber-500" />
                )}
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    Mobile Push Alerts:{" "}
                    {health.webPushConfigured
                      ? "VAPID Push Active"
                      : "In-App Alerts Active (Optional VAPID Pending)"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {health.webPushConfigured
                      ? "Students receive OS-level mobile push alerts on upload."
                      : "Add VAPID keys in .env to also send background mobile lock-screen alerts."}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {tab === "notes" && <NotesManager notes={notes} onRefresh={loadAll} />}
        {tab === "assignments" && (
          <AssignmentsManager assignments={assignments} onRefresh={loadAll} />
        )}
        {tab === "tests" && <TestsManager tests={tests} onRefresh={loadAll} />}
        {tab === "notices" && (
          <NoticesManager notices={notices} onRefresh={loadAll} />
        )}
        {tab === "discussion" && (
          <DiscussionRoom
            role="admin"
            currentUserId="admin-sir"
            initialClassLevel={6}
          />
        )}
        {tab === "students" && (
          <StudentsManager students={students} onRefresh={loadAll} />
        )}
        {tab === "training" && <AdminTrainingHub />}

        {tab === "settings" && (
          <div className="mx-auto max-w-2xl space-y-6">
            <form
              onSubmit={handleSaveSettings}
              className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
            >
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Website Branding, Google AdSense &amp; Android APK
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update website name, coach name, Android APK download link, or
                Google AdSense anytime.
              </p>
            </div>

            {settingsSaved && (
              <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-5 w-5" />
                Settings saved successfully!
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-800">
                Website Name
              </label>
              <input
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-800">
                Website Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-800">
                Academic Coach Display Name
              </label>
              <input
                type="text"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-3">
              <div>
                <p className="text-sm font-extrabold text-emerald-950">
                  Android App (.apk) Download Link
                </p>
                <p className="text-xs text-emerald-800">
                  Paste your `.apk` link (Google Drive / GitHub Releases) or
                  upload a small `.apk` file so students can download the Android
                  APK directly.
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={apkUrl}
                  onChange={(e) => setApkUrl(e.target.value)}
                  placeholder="https://... or /api/files/..."
                  className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={apkVersion}
                  onChange={(e) => setApkVersion(e.target.value)}
                  placeholder="Version (e.g. v1.0)"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100">
                <Upload className="h-4 w-4" />
                {uploadingApk ? "Uploading APK..." : "Upload .apk File (Under 4 MB)"}
                <input
                  type="file"
                  accept=".apk,application/vnd.android.package-archive"
                  onChange={handleUploadApk}
                  className="hidden"
                />
              </label>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    Future Google AdSense
                  </p>
                  <p className="text-xs text-slate-500">
                    Turn on when your AdSense account is approved.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={adsenseEnabled}
                  onChange={(e) => setAdsenseEnabled(e.target.checked)}
                  className="h-5 w-5 accent-indigo-600"
                />
              </div>
              <input
                type="text"
                value={adsensePubId}
                onChange={(e) => setAdsensePubId(e.target.value)}
                placeholder="Publisher ID (e.g. ca-pub-1234567890123456)"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>

            <button
              type="submit"
              className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-indigo-700"
            >
              Save Settings
            </button>
          </form>

            <form
              onSubmit={handleUpdateCredentials}
              className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900">
                      Academic Coach Login &amp; Password
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Change your admin username or password anytime. Stored
                      encrypted in MongoDB.
                    </p>
                  </div>
                </div>

                {adminUsername && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                    Current ID: <code className="font-extrabold">{adminUsername}</code>
                    {hasCustomCreds ? " (Custom)" : " (Default)"}
                  </span>
                )}
              </div>

              {credsMessage && (
                <div
                  className={`flex items-center gap-2 rounded-2xl border p-3.5 text-sm font-bold ${
                    credsMessage.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  {credsMessage.type === "success" ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 shrink-0" />
                  )}
                  <span>{credsMessage.text}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-800">
                  Current Password *
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current admin password"
                    required
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm outline-none focus:border-amber-400 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    aria-label="Toggle current password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showCurrentPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-slate-800">
                  New Admin Username
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="e.g. pabitra.sir"
                  minLength={3}
                  maxLength={32}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-amber-400 focus:bg-white"
                />
                <p className="text-[11px] text-slate-500">
                  3–32 characters (letters, numbers, dot, underscore, or dash).
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-800">
                    New Password{" "}
                    <span className="font-normal text-slate-400">
                      (optional)
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPw ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Leave blank to keep same"
                      minLength={4}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm outline-none focus:border-amber-400 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((v) => !v)}
                      aria-label="Toggle new password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700"
                    >
                      {showNewPw ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-800">
                    Confirm New Password
                  </label>
                  <input
                    type={showNewPw ? "text" : "password"}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    disabled={!newPassword}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-amber-400 focus:bg-white disabled:opacity-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingCreds}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-600 px-6 py-3 text-sm font-extrabold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {savingCreds ? (
                  <>
                    <DotsLoader light />
                    <span>Updating Login...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    Update Username &amp; Password
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
