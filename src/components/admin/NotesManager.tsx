"use client";

import { useState } from "react";
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  Send,
  Link2,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Eye,
} from "lucide-react";
import { ClassSubjectPicker } from "@/components/admin/ClassSubjectPicker";
import { RichNoteEditor } from "@/components/admin/RichNoteEditor";
import { NOTE_TYPES, buildWhatsAppShareUrl } from "@/lib/constants";
import { compressImageFile } from "@/lib/image-utils";
import {
  NoteViewerModal,
  type NoteItem,
} from "@/components/student/NoteViewerModal";

interface McqDraft {
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export function NotesManager({
  notes,
  onRefresh,
}: {
  notes: NoteItem[];
  onRefresh: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [noteType, setNoteType] = useState<NoteItem["noteType"]>("text");
  const [contentText, setContentText] = useState("");
  const [externalLink, setExternalLink] = useState("");
  const [mediaFiles, setMediaFiles] = useState<
    { fileId: string; name: string; mimeType: string; size: number }[]
  >([]);
  const [mcqs, setMcqs] = useState<McqDraft[]>([
    {
      question: "",
      options: ["", "", "", ""],
      correctIndex: 0,
      explanation: "",
    },
  ]);
  const [previewNote, setPreviewNote] = useState<NoteItem | null>(null);

  const [classes, setClasses] = useState<number[]>([]);
  const [streams, setStreams] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState<{
    title: string;
    classes: number[];
    subjects: string[];
  } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      const uploaded: typeof mediaFiles = [];
      for (const rawFile of files) {
        const fileToSend = rawFile.type.startsWith("image/")
          ? await compressImageFile(rawFile)
          : rawFile;
        const fd = new FormData();
        fd.append("file", fileToSend);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "File upload failed");
        uploaded.push(data.file);
      }
      setMediaFiles((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessInfo(null);
    setSubmitting(true);

    try {
      const cleanedMcqs =
        noteType === "mcq"
          ? mcqs.filter(
              (m) =>
                m.question.trim() && m.options.some((o) => o.trim().length > 0)
            )
          : [];

      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          noteType,
          contentText,
          mediaFiles,
          externalLink,
          mcqs: cleanedMcqs,
          classes,
          streams,
          subjects,
          customSubjects,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to upload note");

      setSuccessInfo({
        title,
        classes,
        subjects: [...subjects, ...customSubjects],
      });
      setTitle("");
      setDescription("");
      setContentText("");
      setExternalLink("");
      setMediaFiles([]);
      setMcqs([
        {
          question: "",
          options: ["", "", "", ""],
          correctIndex: 0,
          explanation: "",
        },
      ]);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish note");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm("Delete this note?")) return;
    await fetch(`/api/notes/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="space-y-8">
      {/* Create Note Form */}
      <form
        onSubmit={handlePublish}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Upload Simple Notes for Students
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Students in selected classes receive an instant notification on
            their phone!
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successInfo && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>
                Note &ldquo;{successInfo.title}&rdquo; uploaded &amp; students
                notified!
              </span>
            </div>
            <a
              href={buildWhatsAppShareUrl(
                `📚 *New Tuition Note Uploaded!*\n\n*Topic:* ${successInfo.title}\n*Class:* ${successInfo.classes.join(
                  ", "
                )}\n*Subject:* ${successInfo.subjects.join(
                  ", "
                )}\n\nOpen portal to read/listen:\n${origin}/student?tab=notes`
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

        {/* Note Type Selector */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-900">
            1. Choose Note Format *
          </label>
          <div className="flex flex-wrap gap-2">
            {NOTE_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setNoteType(t.value)}
                className={`rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-all ${
                  noteType === t.value
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-200"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title & Description */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-800">
              2. Note Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chapter 3: Laws of Motion Summary"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-800">
              Short Instruction / Tip (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Revise this before tomorrow's class"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Class & Subject Checkboxes */}
        <ClassSubjectPicker
          selectedClasses={classes}
          onChangeClasses={setClasses}
          selectedStreams={streams}
          onChangeStreams={setStreams}
          selectedSubjects={subjects}
          onChangeSubjects={setSubjects}
          customSubjects={customSubjects}
          onChangeCustomSubjects={setCustomSubjects}
        />

        {/* Content Inputs Based on Type */}
        {(noteType === "text" ||
          noteType === "pdf" ||
          noteType === "image" ||
          noteType === "audio" ||
          noteType === "video") && (
          <div className="space-y-2.5">
            <label className="block text-sm font-bold text-slate-800">
              Written Note / Explanation (MS Word Format + Math / Physics / Chemistry)
            </label>
            <RichNoteEditor
              value={contentText}
              onChange={setContentText}
              selectedSubjects={[...subjects, ...customSubjects]}
              minHeightClass={
                noteType === "text" ? "min-h-[240px]" : "min-h-[140px]"
              }
            />
          </div>
        )}

        {(noteType === "pdf" ||
          noteType === "image" ||
          noteType === "audio" ||
          noteType === "video") && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">
              Upload {noteType.toUpperCase()} File(s)
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-5 text-sm font-bold text-indigo-700 hover:bg-indigo-50">
              <Upload className="h-5 w-5" />
              {uploading
                ? "Uploading..."
                : `Tap to Upload ${noteType.toUpperCase()}`}
              <input
                type="file"
                multiple={noteType === "image"}
                accept={
                  noteType === "pdf"
                    ? "application/pdf"
                    : noteType === "image"
                    ? "image/*"
                    : noteType === "audio"
                    ? "audio/*"
                    : "video/*"
                }
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            {mediaFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {mediaFiles.map((f, idx) => (
                  <span
                    key={f.fileId}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    {f.name}
                    <button
                      type="button"
                      onClick={() =>
                        setMediaFiles((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {noteType === "link" && (
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-800">
              Paste Link (YouTube / Facebook / Image / Video URL) *
            </label>
            <div className="relative">
              <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="url"
                required
                value={externalLink}
                onChange={(e) => setExternalLink(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or Facebook video link"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        {noteType === "mcq" && (
          <div className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-indigo-950">
                Practice MCQ Questions
              </h3>
              <button
                type="button"
                onClick={() =>
                  setMcqs((prev) => [
                    ...prev,
                    {
                      question: "",
                      options: ["", "", "", ""],
                      correctIndex: 0,
                      explanation: "",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Question
              </button>
            </div>

            {mcqs.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-indigo-700">
                    Question {qIdx + 1}
                  </span>
                  {mcqs.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setMcqs((prev) => prev.filter((_, i) => i !== qIdx))
                      }
                      className="text-xs font-bold text-rose-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => {
                    const next = [...mcqs];
                    next[qIdx].question = e.target.value;
                    setMcqs(next);
                  }}
                  placeholder="Enter MCQ question"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`note-mcq-${qIdx}`}
                        checked={q.correctIndex === oIdx}
                        onChange={() => {
                          const next = [...mcqs];
                          next[qIdx].correctIndex = oIdx;
                          setMcqs(next);
                        }}
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...mcqs];
                          next[qIdx].options[oIdx] = e.target.value;
                          setMcqs(next);
                        }}
                        placeholder={`Option ${oIdx + 1}`}
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => {
                    const next = [...mcqs];
                    next[qIdx].explanation = e.target.value;
                    setMcqs(next);
                  }}
                  placeholder="Optional short explanation for students"
                  className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                />
              </div>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || uploading}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting
            ? "Publishing & Sending Alerts..."
            : "Publish Note & Notify Students"}
        </button>
      </form>

      {/* Uploaded Notes History */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">
          Uploaded Notes ({notes.length})
        </h3>
        {notes.length === 0 ? (
          <p className="text-sm text-slate-500">No notes uploaded yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {notes.map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div>
                  <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                    {n.noteType} • Class {n.classes.join(", ")}
                  </span>
                  <h4 className="mt-1 text-sm font-extrabold text-slate-900">
                    {n.title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {[...(n.subjects || []), ...(n.customSubjects || [])].join(
                      ", "
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewNote(n)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                    title="Preview note"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(n.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete note"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <NoteViewerModal
        note={previewNote}
        onClose={() => setPreviewNote(null)}
      />
    </div>
  );
}
