"use client";

import { useState } from "react";
import {
  Megaphone,
  Send,
  Trash2,
  Pin,
  Check,
  Upload,
  FileText,
  X,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import { CLASS_LEVELS, STREAMS, buildWhatsAppShareUrl } from "@/lib/constants";
import { compressImageFile } from "@/lib/image-utils";

export interface NoticeItem {
  id: string;
  title: string;
  message: string;
  priority: "normal" | "important" | "urgent";
  isPinned: boolean;
  classes: number[];
  streams: string[];
  attachment?: {
    fileId: string;
    name: string;
    mimeType: string;
  } | null;
  createdAt: string;
}

export function NoticesManager({
  notices,
  onRefresh,
}: {
  notices: NoticeItem[];
  onRefresh: () => void;
}) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<"normal" | "important" | "urgent">(
    "normal"
  );
  const [isPinned, setIsPinned] = useState(true);
  const [classes, setClasses] = useState<number[]>([...CLASS_LEVELS]);
  const [streams, setStreams] = useState<string[]>([]);
  const [attachment, setAttachment] = useState<{
    fileId: string;
    name: string;
    mimeType: string;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [publishedNotice, setPublishedNotice] = useState<NoticeItem | null>(
    null
  );

  const toggleClass = (cls: number) => {
    if (classes.includes(cls)) {
      setClasses(classes.filter((c) => c !== cls));
    } else {
      setClasses([...classes, cls].sort((a, b) => a - b));
    }
  };

  const handleAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const sendFile = file.type.startsWith("image/")
        ? await compressImageFile(file)
        : file;
      const fd = new FormData();
      fd.append("file", sendFile);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.file) {
        setAttachment(data.file);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPublishedNotice(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          message,
          priority,
          isPinned,
          classes: classes.length > 0 ? classes : [...CLASS_LEVELS],
          streams,
          attachment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post notice");

      setPublishedNotice(data.notice);
      setTitle("");
      setMessage("");
      setAttachment(null);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish notice");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this notice?")) return;
    await fetch(`/api/notices/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="space-y-8">
      <form
        onSubmit={handlePublish}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <Megaphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Publish Notice Board Announcement
            </h2>
            <p className="text-xs text-slate-500">
              Share class timings, holiday notices, exam schedules, or urgent updates.
              Students receive instant mobile &amp; bell alerts!
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {publishedNotice && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>Notice posted &amp; students notified!</span>
            </div>
            <a
              href={buildWhatsAppShareUrl(
                `📢 *Important Notice:* ${publishedNotice.title}\n\n${publishedNotice.message}\n\nOpen Student Portal:\n${origin}/student?tab=notices`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Also Share on WhatsApp
            </a>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="block text-sm font-bold text-slate-800">
              Notice Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Tomorrow Morning Batch Timing Change / Holiday Notice"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-800">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as "normal" | "important" | "urgent")
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-bold"
            >
              <option value="normal">Normal Notice</option>
              <option value="important">Important Notice</option>
              <option value="urgent">Urgent Alert</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-slate-800">
            Notice Message *
          </label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write full notice details in English and/or Assamese..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Target Classes */}
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-extrabold text-slate-900">
              Show Notice To Classes:
            </label>
            <button
              type="button"
              onClick={() =>
                setClasses(
                  classes.length === CLASS_LEVELS.length ? [] : [...CLASS_LEVELS]
                )
              }
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              {classes.length === CLASS_LEVELS.length
                ? "Clear"
                : "Select All Classes (6–12)"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {CLASS_LEVELS.map((cls) => {
              const checked = classes.includes(cls);
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => toggleClass(cls)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold ${
                    checked
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <span
                    className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded border ${
                      checked
                        ? "border-white bg-white text-indigo-600"
                        : "border-slate-300"
                    }`}
                  >
                    {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  Class {cls}
                </button>
              );
            })}
          </div>

          {(classes.includes(11) || classes.includes(12)) && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs font-bold text-slate-600">
                Class 11/12 Stream (optional):
              </span>
              {STREAMS.map((st) => {
                const active = streams.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      setStreams(
                        active
                          ? streams.filter((x) => x !== st)
                          : [...streams, st]
                      )
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                      active
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Attach Image / PDF (Optional)"}
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleAttach}
                className="hidden"
              />
            </label>
            {attachment && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                <FileText className="h-3.5 w-3.5" />
                {attachment.name}
                <button type="button" onClick={() => setAttachment(null)}>
                  <X className="h-3.5 w-3.5 text-rose-500" />
                </button>
              </span>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            <Pin className="h-3.5 w-3.5 text-amber-500" />
            Pin to top of Student Dashboard
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Publishing Notice..." : "Post Notice & Notify Students"}
        </button>
      </form>

      {/* Active Notices */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">
          Published Notices ({notices.length})
        </h3>
        {notices.length === 0 ? (
          <p className="text-sm text-slate-500">No notices posted yet.</p>
        ) : (
          <div className="space-y-3">
            {notices.map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                        n.priority === "urgent"
                          ? "bg-rose-100 text-rose-700"
                          : n.priority === "important"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-indigo-100 text-indigo-700"
                      }`}
                    >
                      {n.priority}
                    </span>
                    {n.isPinned && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        <Pin className="h-2.5 w-2.5" />
                        Pinned
                      </span>
                    )}
                    <span className="text-[11px] font-semibold text-slate-500">
                      Class {n.classes.join(", ")}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {n.title}
                  </h4>
                  <p className="text-xs text-slate-600 whitespace-pre-wrap">
                    {n.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(n.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
