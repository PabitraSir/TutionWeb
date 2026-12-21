"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Send,
  Upload,
  Eye,
  X,
  Check,
  AlertCircle,
  CheckCircle2,
  FileText,
  Award,
} from "lucide-react";
import { ClassSubjectPicker } from "@/components/admin/ClassSubjectPicker";
import { TEST_FORMATS } from "@/lib/constants";

export interface AdminTest {
  id: string;
  title: string;
  description: string;
  classes: number[];
  subjects: string[];
  customSubjects: string[];
  testFormat: "mcq" | "short" | "long" | "short_long" | "pdf";
  durationMinutes: number;
  totalMarks: number;
  submissionCount: number;
  pendingReviewCount: number;
  createdAt: string;
}

interface TestSubRecord {
  id: string;
  studentName: string;
  studentClass: number;
  studentStream?: string | null;
  studentMobile: string;
  mcqScore: number;
  mcqTotalMarks: number;
  subjectiveAnswers: { questionIndex: number; answerText: string }[];
  answerPdf?: { fileId: string; name: string } | null;
  answerImages?: { fileId: string; name: string }[];
  manualMarks?: number | null;
  totalScore: number;
  teacherFeedback?: string;
  status: "auto_graded" | "pending_review" | "graded";
}

export function TestsManager({
  tests,
  onRefresh,
}: {
  tests: AdminTest[];
  onRefresh: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [testFormat, setTestFormat] =
    useState<AdminTest["testFormat"]>("mcq");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [totalMarks, setTotalMarks] = useState(20);

  const [mcqs, setMcqs] = useState([
    { question: "", options: ["", "", "", ""], correctIndex: 0, marks: 1 },
  ]);
  const [subjectiveQuestions, setSubjectiveQuestions] = useState<
    { prompt: string; qType: "short" | "long"; maxMarks: number }[]
  >([{ prompt: "", qType: "short", maxMarks: 5 }]);
  const [questionPdf, setQuestionPdf] = useState<{
    fileId: string;
    name: string;
  } | null>(null);

  const [classes, setClasses] = useState<number[]>([]);
  const [streams, setStreams] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [reviewModal, setReviewModal] = useState<{
    test: AdminTest & {
      subjectiveQuestions?: {
        prompt: string;
        qType: "short" | "long";
        maxMarks: number;
      }[];
    };
    submissions: TestSubRecord[];
  } | null>(null);

  const [markInputs, setMarkInputs] = useState<
    Record<string, { marks: string; feedback: string }>
  >({});

  const handleUploadQuestionPdf = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.file) {
      setQuestionPdf({ fileId: data.file.fileId, name: data.file.name });
    }
    e.target.value = "";
  };

  const handlePublishTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          testFormat,
          durationMinutes,
          totalMarks,
          mcqs:
            testFormat === "mcq"
              ? mcqs.filter((m) => m.question.trim())
              : [],
          subjectiveQuestions:
            testFormat === "short" ||
            testFormat === "long" ||
            testFormat === "short_long"
              ? subjectiveQuestions.filter((q) => q.prompt.trim())
              : [],
          questionPdf: testFormat === "pdf" ? questionPdf : null,
          classes,
          streams,
          subjects,
          customSubjects,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish test");

      setSuccessMsg(
        `Test "${title}" published! Students have been notified.`
      );
      setTitle("");
      setDescription("");
      setQuestionPdf(null);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publish test");
    } finally {
      setSubmitting(false);
    }
  };

  const openReviewModal = async (t: AdminTest) => {
    const res = await fetch(`/api/tests/${t.id}/submissions`);
    const data = await res.json();
    if (res.ok) {
      const init: Record<string, { marks: string; feedback: string }> = {};
      (data.submissions || []).forEach((s: TestSubRecord) => {
        init[s.id] = {
          marks:
            s.manualMarks !== null && s.manualMarks !== undefined
              ? String(s.manualMarks)
              : "",
          feedback: s.teacherFeedback || "",
        };
      });
      setMarkInputs(init);
      setReviewModal({
        test: data.test,
        submissions: data.submissions || [],
      });
    }
  };

  const saveManualMarks = async (testId: string, submissionId: string) => {
    const entry = markInputs[submissionId];
    if (!entry || entry.marks === "") return;
    await fetch(`/api/tests/${testId}/submissions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId,
        manualMarks: Number(entry.marks),
        teacherFeedback: entry.feedback,
      }),
    });
    if (reviewModal) {
      openReviewModal(reviewModal.test);
      onRefresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this test and all student scores?")) return;
    await fetch(`/api/tests/${id}`, { method: "DELETE" });
    onRefresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handlePublishTest}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Create Online Test
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            MCQ tests are auto-evaluated instantly! Short, Long &amp; PDF tests
            can be checked and marked by the Academic Coach anytime.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Test Format Checkboxes */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-900">
            1. Select Test Question Type (Checkbox) *
          </label>
          <div className="flex flex-wrap gap-2">
            {TEST_FORMATS.map((fmt) => {
              const checked = testFormat === fmt.value;
              return (
                <button
                  key={fmt.value}
                  type="button"
                  onClick={() => {
                    setTestFormat(fmt.value);
                    if (fmt.value === "long") {
                      setSubjectiveQuestions([
                        { prompt: "", qType: "long", maxMarks: 10 },
                      ]);
                    } else if (fmt.value === "short") {
                      setSubjectiveQuestions([
                        { prompt: "", qType: "short", maxMarks: 3 },
                      ]);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold ${
                    checked
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700"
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
                  {fmt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="block text-sm font-bold text-slate-800">
              Test Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sunday Weekly Science Unit Test"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Time (Min)
              </label>
              <input
                type="number"
                min={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Total Marks
              </label>
              <input
                type="number"
                min={1}
                value={totalMarks}
                onChange={(e) => setTotalMarks(Number(e.target.value))}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm"
              />
            </div>
          </div>
        </div>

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

        {/* MCQ Builder */}
        {testFormat === "mcq" && (
          <div className="space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-indigo-950">
                MCQ Questions (Auto-Graded)
              </h4>
              <button
                type="button"
                onClick={() =>
                  setMcqs((p) => [
                    ...p,
                    {
                      question: "",
                      options: ["", "", "", ""],
                      correctIndex: 0,
                      marks: 1,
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
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-700">
                    Q{qIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-slate-500">Marks:</label>
                    <input
                      type="number"
                      min={1}
                      value={q.marks}
                      onChange={(e) => {
                        const next = [...mcqs];
                        next[qIdx].marks = Number(e.target.value) || 1;
                        setMcqs(next);
                      }}
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => {
                    const next = [...mcqs];
                    next[qIdx].question = e.target.value;
                    setMcqs(next);
                  }}
                  placeholder="Enter question..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`test-mcq-${qIdx}`}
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
              </div>
            ))}
          </div>
        )}

        {/* Short / Long Subjective Builder */}
        {(testFormat === "short" ||
          testFormat === "long" ||
          testFormat === "short_long") && (
          <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-amber-950">
                Short / Long Questions (Manual Checking by Coach)
              </h4>
              <button
                type="button"
                onClick={() =>
                  setSubjectiveQuestions((p) => [
                    ...p,
                    {
                      prompt: "",
                      qType: testFormat === "long" ? "long" : "short",
                      maxMarks: testFormat === "long" ? 10 : 4,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Question
              </button>
            </div>
            {subjectiveQuestions.map((sq, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">
                    Q{idx + 1}
                  </span>
                  <select
                    value={sq.qType}
                    onChange={(e) => {
                      const next = [...subjectiveQuestions];
                      next[idx].qType = e.target.value as "short" | "long";
                      setSubjectiveQuestions(next);
                    }}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold"
                  >
                    <option value="short">Short Answer</option>
                    <option value="long">Long Answer</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={sq.maxMarks}
                    onChange={(e) => {
                      const next = [...subjectiveQuestions];
                      next[idx].maxMarks = Number(e.target.value) || 5;
                      setSubjectiveQuestions(next);
                    }}
                    className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                  />
                  <span className="text-xs text-slate-500">Marks</span>
                </div>
                <textarea
                  rows={2}
                  value={sq.prompt}
                  onChange={(e) => {
                    const next = [...subjectiveQuestions];
                    next[idx].prompt = e.target.value;
                    setSubjectiveQuestions(next);
                  }}
                  placeholder="Write question here..."
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        {/* PDF Question Paper */}
        {testFormat === "pdf" && (
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <label className="block text-sm font-bold text-slate-800">
              Upload Question Paper PDF *
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-indigo-300 bg-white p-5 text-sm font-bold text-indigo-700 hover:bg-indigo-50">
              <Upload className="h-5 w-5" />
              {questionPdf
                ? `Uploaded: ${questionPdf.name}`
                : "Select Question Paper PDF"}
              <input
                type="file"
                accept="application/pdf"
                onChange={handleUploadQuestionPdf}
                className="hidden"
              />
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting ? "Publishing Test..." : "Publish Test & Notify Students"}
        </button>
      </form>

      {/* Tests List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">
          Published Tests &amp; Evaluation ({tests.length})
        </h3>
        {tests.length === 0 ? (
          <p className="text-sm text-slate-500">No tests created yet.</p>
        ) : (
          <div className="space-y-3">
            {tests.map((t) => (
              <div
                key={t.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-indigo-700">
                      {t.testFormat.replace("_", " + ")} • Class{" "}
                      {t.classes.join(", ")}
                    </span>
                    <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      {t.totalMarks} Marks
                    </span>
                    {t.pendingReviewCount > 0 && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-800">
                        {t.pendingReviewCount} Pending Checking
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {t.title}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openReviewModal(t)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Submissions &amp; Marks ({t.submissionCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t.id)}
                    className="rounded-xl border border-slate-200 bg-white p-2 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review & Grading Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-indigo-50/70">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {reviewModal.test.title} — Student Scores
                </h3>
                <p className="text-xs text-slate-500">
                  Total Marks: {reviewModal.test.totalMarks}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModal(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {reviewModal.submissions.length === 0 ? (
                <p className="text-center text-sm text-slate-500 py-8">
                  No student has attempted this test yet.
                </p>
              ) : (
                reviewModal.submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-2xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {sub.studentName} (Class {sub.studentClass}
                          {sub.studentStream ? ` ${sub.studentStream}` : ""})
                        </p>
                        <p className="text-xs text-slate-500">
                          Mobile: {sub.studentMobile}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                          sub.status === "pending_review"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        <Award className="h-3.5 w-3.5" />
                        {sub.status === "auto_graded"
                          ? `Auto Score: ${sub.mcqScore}/${sub.mcqTotalMarks}`
                          : sub.status === "graded"
                          ? `Graded: ${sub.totalScore}/${reviewModal.test.totalMarks}`
                          : "Pending Coach Review"}
                      </span>
                    </div>

                    {/* Subjective Answers */}
                    {sub.subjectiveAnswers && sub.subjectiveAnswers.length > 0 && (
                      <div className="space-y-2">
                        {sub.subjectiveAnswers.map((ans) => (
                          <div
                            key={ans.questionIndex}
                            className="rounded-xl bg-slate-50 p-3 text-xs space-y-1"
                          >
                            <p className="font-bold text-slate-700">
                              Q{ans.questionIndex + 1}:{" "}
                              {reviewModal.test.subjectiveQuestions?.[
                                ans.questionIndex
                              ]?.prompt || ""}
                            </p>
                            <p className="text-slate-900 whitespace-pre-wrap">
                              {ans.answerText || "(Blank)"}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Uploaded Answer PDF / Photos */}
                    {sub.answerPdf && (
                      <a
                        href={`/api/files/${sub.answerPdf.fileId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"
                      >
                        <FileText className="h-4 w-4" />
                        Answer PDF: {sub.answerPdf.name}
                      </a>
                    )}

                    {sub.answerImages && sub.answerImages.length > 0 && (
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                        {sub.answerImages.map((img) => (
                          <a
                            key={img.fileId}
                            href={`/api/files/${img.fileId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="aspect-square overflow-hidden rounded-lg border border-slate-200 block"
                          >
                            <img
                              src={`/api/files/${img.fileId}`}
                              alt={img.name}
                              className="h-full w-full object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Manual Marks Input (especially for short/long/pdf tests) */}
                    {reviewModal.test.testFormat !== "mcq" && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <input
                          type="number"
                          min={0}
                          max={reviewModal.test.totalMarks}
                          placeholder={`Marks / ${reviewModal.test.totalMarks}`}
                          value={markInputs[sub.id]?.marks || ""}
                          onChange={(e) =>
                            setMarkInputs((p) => ({
                              ...p,
                              [sub.id]: { ...p[sub.id], marks: e.target.value },
                            }))
                          }
                          className="w-28 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Remark for student"
                          value={markInputs[sub.id]?.feedback || ""}
                          onChange={(e) =>
                            setMarkInputs((p) => ({
                              ...p,
                              [sub.id]: {
                                ...p[sub.id],
                                feedback: e.target.value,
                              },
                            }))
                          }
                          className="flex-1 min-w-[180px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            saveManualMarks(reviewModal.test.id, sub.id)
                          }
                          className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Save Marks
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
