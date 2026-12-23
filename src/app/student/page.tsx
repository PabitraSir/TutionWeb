"use client";

import { useEffect, useState, useCallback, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  ClipboardCheck,
  Award,
  Bell,
  LogOut,
  MessageCircle,
  User,
  FileText,
  Video,
  Headphones,
  Image as ImageIcon,
  Link2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Megaphone,
  Pin,
  Users,
  MessageSquare,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { PushPermissionBanner } from "@/components/PushPermissionBanner";
import { AdBanner } from "@/components/AdBanner";
import { AppDownloadButton } from "@/components/AppDownloadModal";
import { FeedbackPopup } from "@/components/FeedbackPopup";
import { ClassroomLoader } from "@/components/ui/Loaders";
import {
  NoteViewerModal,
  type NoteItem,
} from "@/components/student/NoteViewerModal";
import {
  AssignmentSubmitModal,
  type AssignmentItem,
} from "@/components/student/AssignmentSubmitModal";
import {
  TestRunnerModal,
  type TestItem,
} from "@/components/student/TestRunnerModal";
import { StudentProfilePanel } from "@/components/student/StudentProfilePanel";
import {
  BatchmatesPanel,
  type BatchmateItem,
} from "@/components/student/BatchmatesPanel";
import { DiscussionRoom } from "@/components/DiscussionRoom";
import type { NoticeItem } from "@/components/admin/NoticesManager";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/constants";
import {
  PREVIEW_ASSIGNMENTS,
  PREVIEW_BATCHMATES,
  PREVIEW_DISCUSSION,
  PREVIEW_NOTES,
  PREVIEW_NOTICES,
  PREVIEW_NOTIFICATIONS,
  PREVIEW_STUDENT,
  PREVIEW_TESTS,
} from "@/lib/student-preview-data";

interface StudentUser {
  userId: string;
  role: "student" | "admin";
  name: string;
  schoolName?: string;
  classLevel: number;
  stream?: string | null;
  mobile: string;
  avatar?: string;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "note" | "assignment" | "test" | "announcement";
  createdAt: string;
  isRead: boolean;
}

function StudentDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPreview = searchParams.get("preview") === "1";
  const initialTab =
    (searchParams.get("tab") as
      | "notes"
      | "assignments"
      | "tests"
      | "notices"
      | "batchmates"
      | "discussion"
      | "profile") || "notes";

  const [user, setUser] = useState<StudentUser | null>(
    isPreview ? PREVIEW_STUDENT : null
  );
  const [loading, setLoading] = useState(!isPreview);
  const [activeTab, setActiveTab] = useState<
    | "notes"
    | "assignments"
    | "tests"
    | "notices"
    | "batchmates"
    | "discussion"
    | "profile"
  >(initialTab);

  const [notes, setNotes] = useState<NoteItem[]>(
    isPreview ? PREVIEW_NOTES : []
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(
    isPreview ? PREVIEW_ASSIGNMENTS : []
  );
  const [tests, setTests] = useState<TestItem[]>(
    isPreview ? PREVIEW_TESTS : []
  );
  const [notices, setNotices] = useState<NoticeItem[]>(
    isPreview ? PREVIEW_NOTICES : []
  );
  const [batchmates, setBatchmates] = useState<BatchmateItem[]>(
    isPreview ? PREVIEW_BATCHMATES : []
  );
  const [visibleNotesLimit, setVisibleNotesLimit] = useState(18);
  const [apkConfig, setApkConfig] = useState<{
    apkUrl: string;
    apkVersion: string;
  }>({ apkUrl: siteConfig.apkUrl, apkVersion: siteConfig.apkVersion });
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    isPreview ? PREVIEW_NOTIFICATIONS : []
  );
  const [unreadCount, setUnreadCount] = useState(
    isPreview ? PREVIEW_NOTIFICATIONS.length : 0
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [subjectFilter, setSubjectFilter] = useState("all");

  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [activeAssignment, setActiveAssignment] =
    useState<AssignmentItem | null>(null);
  const [activeTest, setActiveTest] = useState<TestItem | null>(null);

  const loadAll = useCallback(async () => {
    if (isPreview) return;

    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (!meData?.user || meData.user.role !== "student") {
        router.replace("/login");
        return;
      }
      setUser(meData.user);

      const [
        notesRes,
        assignRes,
        testsRes,
        noticesRes,
        matesRes,
        notifRes,
        setRes,
      ] = await Promise.all([
        fetch("/api/notes"),
        fetch("/api/assignments"),
        fetch("/api/tests"),
        fetch("/api/notices"),
        fetch("/api/batchmates"),
        fetch("/api/notifications"),
        fetch("/api/settings"),
      ]);

      const [
        notesData,
        assignData,
        testsData,
        noticesData,
        matesData,
        notifData,
        setData,
      ] = await Promise.all([
        notesRes.json(),
        assignRes.json(),
        testsRes.json(),
        noticesRes.json(),
        matesRes.json(),
        notifRes.json(),
        setRes.json(),
      ]);

      setNotes(notesData.notes || []);
      setAssignments(assignData.assignments || []);
      setTests(testsData.tests || []);
      setNotices(noticesData.notices || []);
      setBatchmates(matesData.batchmates || []);
      setNotifications(notifData.notifications || []);
      setUnreadCount(notifData.unreadCount || 0);
      if (setData?.settings) {
        setApkConfig({
          apkUrl: setData.settings.apkUrl || "",
          apkVersion: setData.settings.apkVersion || "v1.0",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [isPreview, router]);

  useEffect(() => {
    if (isPreview) return;
    let active = true;
    async function init() {
      if (active) await loadAll();
    }
    init();
    return () => {
      active = false;
    };
  }, [isPreview, loadAll]);

  const handleMarkNotificationsRead = async () => {
    setNotifOpen((v) => !v);
    if (unreadCount > 0) {
      if (!isPreview) {
        await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
      }
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
  };

  const handleLogout = async () => {
    if (!isPreview) {
      await fetch("/api/auth/logout", { method: "POST" });
    }
    router.push("/login");
  };

  const uniqueSubjects = useMemo(
    () =>
      Array.from(
        new Set(
          notes.flatMap((n) => [
            ...(n.subjects || []),
            ...(n.customSubjects || []),
          ])
        )
      ),
    [notes]
  );

  const filteredNotes = useMemo(
    () =>
      subjectFilter === "all"
        ? notes
        : notes.filter(
            (n) =>
              n.subjects?.includes(subjectFilter) ||
              n.customSubjects?.includes(subjectFilter)
          ),
    [notes, subjectFilter]
  );

  const visibleNotes = useMemo(
    () => filteredNotes.slice(0, visibleNotesLimit),
    [filteredNotes, visibleNotesLimit]
  );

  if (loading) {
    return (
      <ClassroomLoader
        title="GyanSetu Tuition Hub"
        subtitle="Opening your personal classroom..."
      />
    );
  }

  if (!user) return null;

  const noteIcon = (type: NoteItem["noteType"]) => {
    switch (type) {
      case "pdf":
        return FileText;
      case "video":
        return Video;
      case "audio":
        return Headphones;
      case "image":
        return ImageIcon;
      case "link":
        return Link2;
      default:
        return BookOpen;
    }
  };

  const waCoach = buildWhatsAppUrl(
    siteConfig.whatsappNumberRaw,
    `Hello Academic Coach, I am ${user.name} (Class ${user.classLevel}${
      user.stream ? ` ${user.stream}` : ""
    }). I have a doubt.`
  );

  const tabs = [
    {
      id: "notes" as const,
      label: "Daily Notes",
      count: notes.length,
      icon: BookOpen,
    },
    {
      id: "assignments" as const,
      label: "Homework",
      count: assignments.length,
      icon: ClipboardCheck,
    },
    {
      id: "tests" as const,
      label: "Online Tests",
      count: tests.length,
      icon: Award,
    },
    {
      id: "notices" as const,
      label: "Notice Board",
      count: notices.length,
      icon: Megaphone,
    },
    {
      id: "batchmates" as const,
      label: "Batchmates",
      count: batchmates.length,
      icon: Users,
    },
    {
      id: "discussion" as const,
      label: "Discussion",
      count: null,
      icon: MessageSquare,
    },
    {
      id: "profile" as const,
      label: "My Profile",
      count: null,
      icon: User,
    },
  ];

  const pinnedNotice = notices.find((n) => n.isPinned) || null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <BrandLogo href="/student" />

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={handleMarkNotificationsRead}
                className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 hover:bg-slate-50 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-extrabold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-40"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-700"
                      >
                        Close
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="py-6 text-center text-xs text-slate-500">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              if (n.type === "note") setActiveTab("notes");
                              else if (n.type === "assignment")
                                setActiveTab("assignments");
                              else if (n.type === "test") setActiveTab("tests");
                              else if (n.type === "announcement")
                                setActiveTab("notices");
                            }}
                            className="w-full rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-left hover:bg-indigo-50 transition-colors"
                          >
                            <p className="text-xs font-bold text-slate-900">
                              {n.title}
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden md:block">
              <AppDownloadButton
                apkUrl={apkConfig.apkUrl}
                apkVersion={apkConfig.apkVersion}
                variant="compact"
              />
            </div>

            <a
              href={waCoach}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Ask Coach
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {isPreview && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900">
            <span>
              Demo Preview Mode — Viewing sample Class 10 Student Dashboard
              (read-only sample data).
            </span>
            <button
              type="button"
              onClick={() => router.push("/register")}
              className="rounded-lg bg-amber-600 px-3 py-1 text-white hover:bg-amber-700"
            >
              Go to Student Register
            </button>
          </div>
        )}

        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-700 p-5 sm:p-6 text-white shadow-lg shadow-indigo-500/20"
        >
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-white/60 bg-white/15 flex items-center justify-center shrink-0">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-8 w-8 text-white" />
              )}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold text-amber-200">
                <GraduationCap className="h-3.5 w-3.5" />
                Class {user.classLevel}
                {user.stream ? ` • ${user.stream}` : ""}
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-extrabold">
                Namaskar, {user.name}!
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100">
                Showing Notes, Homework &amp; Online Tests exclusively for{" "}
                <strong className="text-white">
                  Class {user.classLevel}
                  {user.stream ? ` (${user.stream})` : ""}
                </strong>
                .
              </p>
            </div>
          </div>

          <a
            href={waCoach}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:hidden inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Coach ({siteConfig.whatsappDisplay})
          </a>
        </motion.div>

        {/* Mobile Push Permission Opt-In */}
        <PushPermissionBanner />

        {/* Pinned Notice Banner */}
        {pinnedNotice && activeTab !== "notices" && (
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-500 p-2 text-white shrink-0">
                <Megaphone className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                    Pinned Notice
                  </span>
                  {pinnedNotice.priority === "urgent" && (
                    <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                      URGENT
                    </span>
                  )}
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {pinnedNotice.title}
                </p>
                <p className="text-xs text-slate-700 line-clamp-2 mt-0.5">
                  {pinnedNotice.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("notices")}
              className="self-end sm:self-center shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700"
            >
              View Notice Board
            </button>
          </div>
        )}

        {/* Big Friendly Tabs */}
        <div className="mb-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-all ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/40"
                }`}
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === "notes" && (
          <div className="space-y-4">
            {uniqueSubjects.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSubjectFilter("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    subjectFilter === "all"
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  All Subjects
                </button>
                {uniqueSubjects.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubjectFilter(sub)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      subjectFilter === sub
                        ? "bg-indigo-600 text-white"
                        : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            {filteredNotes.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
                <BookOpen className="mx-auto h-10 w-10 text-slate-300 mb-3" />
                <p className="text-base font-bold text-slate-700">
                  No notes uploaded for Class {user.classLevel} yet.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  You will get a notification as soon as your Academic Coach uploads new notes!
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleNotes.map((note, idx) => {
                    const Icon = noteIcon(note.noteType);
                    const allSub = [
                      ...(note.subjects || []),
                      ...(note.customSubjects || []),
                    ];
                    return (
                      <motion.div
                        key={note.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx, 6) * 0.03 }}
                        onClick={() => setActiveNote(note)}
                        className="cursor-pointer group rounded-3xl border border-slate-200 bg-white p-5 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-600">
                            {note.noteType}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900 line-clamp-2">
                          {note.title}
                        </h3>
                        {note.description && (
                          <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                            {note.description}
                          </p>
                        )}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {allSub.map((s) => (
                            <span
                              key={s}
                              className="rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
                {filteredNotes.length > visibleNotesLimit && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleNotesLimit((v) => v + 18)}
                      className="rounded-xl border border-indigo-200 bg-white px-5 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                    >
                      Load More Notes (
                      {filteredNotes.length - visibleNotesLimit} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "assignments" && (
          <div className="space-y-4">
            {assignments.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
                <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300 mb-3" />
                <p className="text-base font-bold text-slate-700">
                  No homework assigned for Class {user.classLevel}
                  {user.stream ? ` (${user.stream})` : ""} yet!
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {assignments.map((a) => {
                  const sub = a.mySubmission;
                  const allSub = [
                    ...(a.subjects || []),
                    ...(a.customSubjects || []),
                  ];
                  return (
                    <div
                      key={a.id}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            {allSub.join(", ")}
                          </span>
                          {sub ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {sub.status === "graded"
                                ? `Checked: ${sub.marksAwarded ?? 0}/${a.totalMarks}`
                                : "Submitted"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                              <Clock className="h-3.5 w-3.5" />
                              Pending
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {a.title}
                        </h3>
                        {a.description && (
                          <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                            {a.description}
                          </p>
                        )}
                        {a.dueDate && (
                          <p className="mt-2 text-xs font-semibold text-slate-500">
                            Due:{" "}
                            {new Date(a.dueDate).toLocaleDateString("en-IN")}
                          </p>
                        )}
                        {sub?.teacherFeedback && (
                          <p className="mt-2 rounded-xl bg-emerald-50 p-2.5 text-xs font-medium text-emerald-800">
                            Coach&apos;s Remark: {sub.teacherFeedback}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveAssignment(a)}
                        className="w-full rounded-2xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 transition-colors"
                      >
                        {sub ? "View / Update Homework" : "Open & Submit Homework"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "tests" && (
          <div className="space-y-4">
            {tests.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
                <Award className="mx-auto h-10 w-10 text-slate-300 mb-3" />
                <p className="text-base font-bold text-slate-700">
                  No online tests scheduled for Class {user.classLevel}
                  {user.stream ? ` (${user.stream})` : ""} yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {tests.map((t) => {
                  const sub = t.mySubmission;
                  const allSub = [
                    ...(t.subjects || []),
                    ...(t.customSubjects || []),
                  ];
                  return (
                    <div
                      key={t.id}
                      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 uppercase">
                            {t.testFormat.replace("_", " + ")} •{" "}
                            {allSub.join(", ")}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {t.totalMarks} Marks
                          </span>
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          {t.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Time: {t.durationMinutes} minutes
                        </p>

                        {sub && (
                          <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3">
                            {sub.status === "auto_graded" && (
                              <p className="text-sm font-extrabold text-emerald-700">
                                Score: {sub.mcqScore} /{" "}
                                {sub.mcqTotalMarks || t.totalMarks} Marks
                              </p>
                            )}
                            {sub.status === "pending_review" && (
                              <p className="text-xs font-bold text-amber-700">
                                Submitted • Waiting for Coach evaluation
                              </p>
                            )}
                            {sub.status === "graded" && (
                              <p className="text-sm font-extrabold text-emerald-700">
                                Marks Awarded: {sub.totalScore} /{" "}
                                {t.totalMarks}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTest(t)}
                        className={`w-full rounded-2xl py-2.5 text-sm font-bold text-white transition-colors ${
                          sub
                            ? "bg-slate-800 hover:bg-slate-900"
                            : "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700"
                        }`}
                      >
                        {sub ? "View Result / Answers" : "Start Test Now"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "notices" && (
          <div className="space-y-4">
            {notices.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
                <Megaphone className="mx-auto h-10 w-10 text-slate-300 mb-3" />
                <p className="text-base font-bold text-slate-700">
                  No notices for Class {user.classLevel}
                  {user.stream ? ` (${user.stream})` : ""} right now.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notices.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-3xl border p-5 shadow-xs space-y-2 ${
                      n.priority === "urgent"
                        ? "border-rose-200 bg-rose-50/60"
                        : n.priority === "important"
                        ? "border-amber-200 bg-amber-50/50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                          n.priority === "urgent"
                            ? "bg-rose-600 text-white"
                            : n.priority === "important"
                            ? "bg-amber-500 text-white"
                            : "bg-indigo-100 text-indigo-700"
                        }`}
                      >
                        {n.priority}
                      </span>
                      {n.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          <Pin className="h-3 w-3" />
                          Pinned
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {new Date(n.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {n.title}
                    </h3>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                      {n.message}
                    </p>
                    {n.attachment && (
                      <a
                        href={`/api/files/${n.attachment.fileId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        <FileText className="h-4 w-4" />
                        Open Attachment: {n.attachment.name}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "batchmates" && (
          <BatchmatesPanel
            batchmates={batchmates}
            classLevel={user.classLevel}
            currentUserId={user.userId}
          />
        )}

        {activeTab === "discussion" && (
          <DiscussionRoom
            key={`student-discussion-${user.classLevel}`}
            role="student"
            currentUserId={user.userId}
            initialClassLevel={user.classLevel}
            isPreview={isPreview}
            previewMessages={PREVIEW_DISCUSSION}
          />
        )}

        {activeTab === "profile" && (
          <StudentProfilePanel
            user={user}
            waCoach={waCoach}
            isPreview={isPreview}
            apkUrl={apkConfig.apkUrl}
            apkVersion={apkConfig.apkVersion}
            onUpdated={(updated) => {
              setUser(updated);
              if (!isPreview) {
                loadAll();
              }
            }}
          />
        )}

        <AdBanner />
      </main>

      <NoteViewerModal note={activeNote} onClose={() => setActiveNote(null)} />
      <AssignmentSubmitModal
        assignment={activeAssignment}
        onClose={() => setActiveAssignment(null)}
        onSubmitted={loadAll}
      />
      <TestRunnerModal
        test={activeTest}
        onClose={() => setActiveTest(null)}
        onCompleted={loadAll}
      />
      <FeedbackPopup
        role="student"
        userId={user.userId}
        userName={user.name}
        enabled={!isPreview}
      />
    </div>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <ClassroomLoader
          title="GyanSetu Tuition Hub"
          subtitle="Preparing your dashboard..."
        />
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}
