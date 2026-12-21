"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  X,
  CheckCircle2,
  XCircle,
  FileText,
  Upload,
  Award,
  Clock,
  ImagePlus,
  AlertCircle,
} from "lucide-react";
import { compressImageFile } from "@/lib/image-utils";
import { DotsLoader } from "@/components/ui/Loaders";

export interface TestItem {
  id: string;
  title: string;
  description: string;
  classes: number[];
  subjects: string[];
  customSubjects: string[];
  testFormat: "mcq" | "short" | "long" | "short_long" | "pdf";
  durationMinutes: number;
  totalMarks: number;
  mcqs: {
    question: string;
    options: string[];
    correctIndex?: number;
    marks?: number;
  }[];
  subjectiveQuestions: {
    prompt: string;
    qType: "short" | "long";
    maxMarks: number;
  }[];
  questionPdf?: { fileId: string; name: string } | null;
  mySubmission?: {
    id: string;
    mcqAnswers: number[];
    mcqScore: number;
    mcqTotalMarks: number;
    subjectiveAnswers: { questionIndex: number; answerText: string }[];
    answerPdf?: { fileId: string; name: string } | null;
    answerImages?: { fileId: string; name: string }[];
    manualMarks?: number | null;
    totalScore: number;
    teacherFeedback?: string;
    status: "auto_graded" | "pending_review" | "graded";
  } | null;
}

export function TestRunnerModal({
  test,
  onClose,
  onCompleted,
}: {
  test: TestItem | null;
  onClose: () => void;
  onCompleted: () => void;
}) {
  const [mcqAnswers, setMcqAnswers] = useState<number[]>(
    test?.mySubmission?.mcqAnswers || []
  );
  const [subjectiveAnswers, setSubjectiveAnswers] = useState<
    Record<number, string>
  >(() => {
    const map: Record<number, string> = {};
    test?.mySubmission?.subjectiveAnswers?.forEach((a) => {
      map[a.questionIndex] = a.answerText;
    });
    return map;
  });
  const [answerPdf, setAnswerPdf] = useState<{
    fileId: string;
    name: string;
    mimeType: string;
  } | null>(null);
  const [answerPhotos, setAnswerPhotos] = useState<
    { file: File; preview: string }[]
  >([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState("");
  const [resultData, setResultData] = useState<{
    submission: TestItem["mySubmission"];
    mcqsWithKey?: TestItem["mcqs"];
  } | null>(
    test?.mySubmission
      ? { submission: test.mySubmission, mcqsWithKey: test.mcqs }
      : null
  );

  if (!test) return null;

  const isLocked = Boolean(resultData?.submission);

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusText("Uploading PDF...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setAnswerPdf(data.file);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload PDF");
    } finally {
      setStatusText("");
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const uploadedPhotos: {
        fileId: string;
        name: string;
        mimeType: string;
      }[] = [];

      for (let i = 0; i < answerPhotos.length; i++) {
        setStatusText(
          `Uploading answer photo ${i + 1} of ${answerPhotos.length}...`
        );
        const compressed = await compressImageFile(answerPhotos[i].file);
        const fd = new FormData();
        fd.append("file", compressed);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Photo upload failed");
        uploadedPhotos.push(data.file);
      }

      setStatusText("Submitting test...");

      const formattedSubjective = test.subjectiveQuestions.map((_, idx) => ({
        questionIndex: idx,
        answerText: subjectiveAnswers[idx] || "",
      }));

      const res = await fetch(`/api/tests/${test.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mcqAnswers,
          subjectiveAnswers: formattedSubjective,
          answerPdf,
          answerImages: uploadedPhotos,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Test submission failed");

      setResultData({
        submission: data.submission,
        mcqsWithKey: data.mcqsWithKey,
      });

      confetti({ particleCount: 90, spread: 70, origin: { y: 0.65 } });
      onCompleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
      setStatusText("");
    }
  };

  const activeSub = resultData?.submission;
  const mcqsToRender = resultData?.mcqsWithKey || test.mcqs;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-3 sm:p-6 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 bg-indigo-50/70">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-700">
              <span>{test.testFormat.replace("_", " + ")} Test</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {test.durationMinutes} min
              </span>
              <span>•</span>
              <span>{test.totalMarks} Marks</span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
              {test.title}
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

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Score / Status Banner if already submitted */}
          {activeSub && (
            <div
              className={`rounded-2xl border p-5 ${
                activeSub.status === "pending_review"
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <Award
                  className={`h-8 w-8 shrink-0 ${
                    activeSub.status === "pending_review"
                      ? "text-amber-600"
                      : "text-emerald-600"
                  }`}
                />
                <div>
                  {activeSub.status === "auto_graded" && (
                    <>
                      <p className="text-lg font-extrabold text-emerald-900">
                        You Scored {activeSub.mcqScore} out of{" "}
                        {activeSub.mcqTotalMarks || test.totalMarks} Marks!
                      </p>
                      <p className="text-xs text-emerald-700">
                        Auto-evaluated instantly. Review your answers below.
                      </p>
                    </>
                  )}
                  {activeSub.status === "pending_review" && (
                    <>
                      <p className="text-base font-extrabold text-amber-900">
                        Test Submitted! Waiting for Coach Evaluation
                      </p>
                      <p className="text-xs text-amber-800">
                        Your Academic Coach will check your written / PDF answers
                        and award your marks soon.
                      </p>
                    </>
                  )}
                  {activeSub.status === "graded" && (
                    <>
                      <p className="text-lg font-extrabold text-emerald-900">
                        Graded by Academic Coach: {activeSub.totalScore} /{" "}
                        {test.totalMarks} Marks
                      </p>
                      {activeSub.teacherFeedback && (
                        <p className="mt-1 text-sm text-emerald-800">
                          Coach&apos;s Remark: &ldquo;{activeSub.teacherFeedback}
                          &rdquo;
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {test.description && (
            <p className="text-sm text-slate-600 bg-slate-50 rounded-2xl p-4 border border-slate-200">
              {test.description}
            </p>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* MCQ Questions */}
            {test.testFormat === "mcq" && mcqsToRender.length > 0 && (
              <div className="space-y-4">
                {mcqsToRender.map((q, qIdx) => {
                  const chosen = isLocked
                    ? activeSub?.mcqAnswers?.[qIdx]
                    : mcqAnswers[qIdx];
                  return (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-slate-200 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm sm:text-base font-bold text-slate-900">
                          Q{qIdx + 1}. {q.question}
                        </p>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                          {q.marks || 1}m
                        </span>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oIdx) => {
                          const isChosen = chosen === oIdx;
                          const isCorrect =
                            isLocked && q.correctIndex === oIdx;
                          let cls =
                            "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300";

                          if (isLocked) {
                            if (isCorrect) {
                              cls =
                                "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                            } else if (isChosen && !isCorrect) {
                              cls = "border-rose-400 bg-rose-50 text-rose-800";
                            }
                          } else if (isChosen) {
                            cls =
                              "border-indigo-600 bg-indigo-50 text-indigo-900 font-bold";
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={isLocked}
                              onClick={() => {
                                const next = [...mcqAnswers];
                                next[qIdx] = oIdx;
                                setMcqAnswers(next);
                              }}
                              className={`flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left text-sm transition-all ${cls}`}
                            >
                              <span>{opt}</span>
                              {isLocked && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                              )}
                              {isLocked && isChosen && !isCorrect && (
                                <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Short / Long Subjective Questions */}
            {(test.testFormat === "short" ||
              test.testFormat === "long" ||
              test.testFormat === "short_long") &&
              test.subjectiveQuestions.length > 0 && (
                <div className="space-y-4">
                  {test.subjectiveQuestions.map((q, qIdx) => (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-slate-200 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm sm:text-base font-bold text-slate-900">
                          Q{qIdx + 1}. {q.prompt}
                        </p>
                        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700 uppercase">
                          {q.qType} • {q.maxMarks}m
                        </span>
                      </div>
                      <textarea
                        rows={q.qType === "long" ? 5 : 3}
                        disabled={isLocked}
                        value={subjectiveAnswers[qIdx] || ""}
                        onChange={(e) =>
                          setSubjectiveAnswers((prev) => ({
                            ...prev,
                            [qIdx]: e.target.value,
                          }))
                        }
                        placeholder="Write your answer here..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none disabled:opacity-75"
                      />
                    </div>
                  ))}
                </div>
              )}

            {/* PDF Question Paper */}
            {test.testFormat === "pdf" && (
              <div className="space-y-5">
                {test.questionPdf && (
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-6 w-6 text-indigo-600" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Question Paper PDF
                        </p>
                        <p className="text-xs text-slate-600">
                          {test.questionPdf.name}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`/api/files/${test.questionPdf.fileId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      Open / Download Question Paper
                    </a>
                  </div>
                )}

                {!isLocked && (
                  <div className="space-y-4 rounded-2xl border border-slate-200 p-4">
                    <p className="text-sm font-extrabold text-slate-900">
                      Upload Your Answer Sheet (PDF or Notebook Photos)
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
                        <Upload className="h-4 w-4" />
                        Upload Answer PDF
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handleUploadPdf}
                          className="hidden"
                        />
                      </label>

                      <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100">
                        <ImagePlus className="h-4 w-4" />
                        Add Answer Photos ({answerPhotos.length}/30)
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []).slice(
                              0,
                              30 - answerPhotos.length
                            );
                            setAnswerPhotos((prev) => [
                              ...prev,
                              ...files.map((file) => ({
                                file,
                                preview: URL.createObjectURL(file),
                              })),
                            ]);
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {answerPdf && (
                      <p className="text-xs font-bold text-emerald-700">
                        PDF Attached: {answerPdf.name}
                      </p>
                    )}

                    {answerPhotos.length > 0 && (
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {answerPhotos.map((p, idx) => (
                          <div
                            key={idx}
                            className="relative aspect-square rounded-lg overflow-hidden border border-slate-200"
                          >
                            <img
                              src={p.preview}
                              alt="Answer sheet"
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setAnswerPhotos((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="absolute top-1 right-1 rounded-full bg-rose-600 p-0.5 text-white"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {statusText && (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-indigo-800">
                  <span>{statusText}</span>
                  <DotsLoader light={false} />
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-200/70">
                  <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 animate-pulse" />
                </div>
              </div>
            )}

            {!isLocked && (
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Test"}
                </button>
              </div>
            )}
          </form>
        </div>
      </motion.div>
    </div>
  );
}
