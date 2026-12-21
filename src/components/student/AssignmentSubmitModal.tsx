"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  X,
  Upload,
  ImagePlus,
  FileText,
  Trash2,
  Send,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { compressImageFile } from "@/lib/image-utils";
import { DotsLoader } from "@/components/ui/Loaders";

export interface AssignmentItem {
  id: string;
  title: string;
  description: string;
  classes: number[];
  subjects: string[];
  customSubjects: string[];
  allowedFormats: ("mcq" | "long" | "pdf" | "images")[];
  mcqs: {
    question: string;
    options: string[];
    correctIndex?: number;
    marks?: number;
  }[];
  attachments: { fileId: string; name: string; mimeType: string }[];
  dueDate?: string | null;
  totalMarks: number;
  mySubmission?: {
    id: string;
    mcqAnswers: number[];
    mcqScore: number;
    longAnswer: string;
    pdfFile?: { fileId: string; name: string } | null;
    imageFiles?: { fileId: string; name: string }[];
    marksAwarded?: number | null;
    teacherFeedback?: string;
    status: string;
  } | null;
}

export function AssignmentSubmitModal({
  assignment,
  onClose,
  onSubmitted,
}: {
  assignment: AssignmentItem | null;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  const [mcqAnswers, setMcqAnswers] = useState<number[]>(
    assignment?.mySubmission?.mcqAnswers || []
  );
  const [longAnswer, setLongAnswer] = useState(
    assignment?.mySubmission?.longAnswer || ""
  );
  const [pdfFile, setPdfFile] = useState<{
    fileId: string;
    name: string;
    mimeType: string;
  } | null>(
    assignment?.mySubmission?.pdfFile
      ? {
          ...assignment.mySubmission.pdfFile,
          mimeType: "application/pdf",
        }
      : null
  );
  const [existingImages, setExistingImages] = useState<
    { fileId: string; name: string; mimeType?: string }[]
  >(assignment?.mySubmission?.imageFiles || []);
  const [newImages, setNewImages] = useState<{ file: File; preview: string }[]>(
    []
  );
  const [uploadingProgress, setUploadingProgress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!assignment) return null;

  const totalImageCount = existingImages.length + newImages.length;

  const handleSelectImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = 30 - totalImageCount;
    if (remaining <= 0) {
      setError("You can upload maximum 30 images per homework.");
      return;
    }

    const picked = files.slice(0, remaining);
    const items = picked.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setNewImages((prev) => [...prev, ...items]);
    setError("");
    e.target.value = "";
  };

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProgress("Uploading PDF...");
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "PDF upload failed");
      setPdfFile(data.file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload PDF");
    } finally {
      setUploadingProgress("");
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const uploadedImages = [...existingImages];

      for (let i = 0; i < newImages.length; i++) {
        setUploadingProgress(
          `Uploading photo ${i + 1} of ${newImages.length}...`
        );
        const compressed = await compressImageFile(newImages[i].file);
        const fd = new FormData();
        fd.append("file", compressed);
        const upRes = await fetch("/api/upload", { method: "POST", body: fd });
        const upData = await upRes.json();
        if (!upRes.ok) {
          throw new Error(upData.error || `Failed to upload image ${i + 1}`);
        }
        uploadedImages.push({
          fileId: upData.file.fileId,
          name: upData.file.name,
          mimeType: upData.file.mimeType,
        });
      }

      setUploadingProgress("Saving homework submission...");

      const res = await fetch(`/api/assignments/${assignment.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mcqAnswers,
          longAnswer,
          pdfFile,
          imageFiles: uploadedImages,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");

      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      onSubmitted();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
      setUploadingProgress("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-6 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 bg-amber-50/60">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
              Homework / Assignment • {assignment.totalMarks} Marks
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {assignment.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {assignment.description && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 whitespace-pre-wrap">
              {assignment.description}
            </div>
          )}

          {/* Teacher Attachments */}
          {assignment.attachments && assignment.attachments.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Coach&apos;s Question Files
              </p>
              <div className="flex flex-wrap gap-2">
                {assignment.attachments.map((att) => (
                  <a
                    key={att.fileId}
                    href={`/api/files/${att.fileId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    <FileText className="h-4 w-4" />
                    {att.name}
                  </a>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* MCQ Section */}
          {assignment.allowedFormats.includes("mcq") &&
            assignment.mcqs &&
            assignment.mcqs.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-extrabold text-slate-900">
                  MCQ Questions
                </h4>
                {assignment.mcqs.map((q, qIdx) => (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-slate-200 p-4 space-y-2.5"
                  >
                    <p className="text-sm font-bold text-slate-900">
                      Q{qIdx + 1}. {q.question}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const selected = mcqAnswers[qIdx] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              const next = [...mcqAnswers];
                              next[qIdx] = oIdx;
                              setMcqAnswers(next);
                            }}
                            className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                              selected
                                ? "border-indigo-600 bg-indigo-50 text-indigo-900 font-bold"
                                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-200"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

          {/* Long Answer Section */}
          {assignment.allowedFormats.includes("long") && (
            <div className="space-y-2">
              <label className="block text-sm font-extrabold text-slate-900">
                Write Your Answer (Long Question &amp; Answer)
              </label>
              <textarea
                rows={5}
                value={longAnswer}
                onChange={(e) => setLongAnswer(e.target.value)}
                placeholder="Type your detailed answer here..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {/* Upload PDF Section */}
          {assignment.allowedFormats.includes("pdf") && (
            <div className="space-y-2">
              <label className="block text-sm font-extrabold text-slate-900">
                Upload PDF Answer Sheet
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
                  <Upload className="h-4 w-4" />
                  Choose PDF File
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleUploadPdf}
                    className="hidden"
                  />
                </label>
                {pdfFile && (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="max-w-[180px] truncate">{pdfFile.name}</span>
                    <button
                      type="button"
                      onClick={() => setPdfFile(null)}
                      className="text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Upload Images (Max 30) */}
          {assignment.allowedFormats.includes("images") && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-extrabold text-slate-900">
                  Upload Notebook Photos (Max 30 Images)
                </label>
                <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-bold text-indigo-700">
                  {totalImageCount} / 30 selected
                </span>
              </div>

              {totalImageCount < 30 && (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-6 text-center hover:bg-indigo-50 transition-colors">
                  <ImagePlus className="h-8 w-8 text-indigo-600 mb-2" />
                  <span className="text-sm font-bold text-indigo-900">
                    Tap to Select Photos from Camera or Gallery
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    You can select multiple notebook pages at once (up to 30)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSelectImages}
                    className="hidden"
                  />
                </label>
              )}

              {(existingImages.length > 0 || newImages.length > 0) && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                  {existingImages.map((img, idx) => (
                    <div
                      key={img.fileId}
                      className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                    >
                      <img
                        src={`/api/files/${img.fileId}`}
                        alt={img.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setExistingImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute right-1 top-1 rounded-full bg-rose-600 p-1 text-white shadow-sm"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {newImages.map((item, idx) => (
                    <div
                      key={idx}
                      className="relative aspect-square overflow-hidden rounded-xl border border-indigo-200 bg-slate-100"
                    >
                      <img
                        src={item.preview}
                        alt="New upload"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setNewImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute right-1 top-1 rounded-full bg-rose-600 p-1 text-white shadow-sm"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {uploadingProgress && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-indigo-800">
                <span>{uploadingProgress}</span>
                <DotsLoader light={false} />
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-200/70">
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 animate-pulse" />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting
                ? "Submitting..."
                : assignment.mySubmission
                ? "Update Homework"
                : "Submit Homework"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
