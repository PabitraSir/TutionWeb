"use client";

import { useState } from "react";
import {
  Check,
  Plus,
  Trash2,
  Send,
  Users,
  MessageCircle,
  Eye,
  X,
  Upload,
  AlertCircle,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { ClassSubjectPicker } from "@/components/admin/ClassSubjectPicker";
import {
  ASSIGNMENT_FORMATS,
  buildWhatsAppShareUrl,
  buildWhatsAppUrl,
} from "@/lib/constants";

export interface AdminAssignment {
  id: string;
  title: string;
  description: string;
  classes: number[];
  streams: string[];
  subjects: string[];
  customSubjects: string[];
  allowedFormats: string[];
  dueDate?: string | null;
  totalMarks: number;
  submittedCount: number;
  targetStudentCount: number;
  createdAt: string;
}

interface SubmissionRecord {
  id: string;
  studentName: string;
  studentClass: number;
  studentStream?: string | null;
  studentMobile: string;
  mcqScore: number;
  longAnswer: string;
  pdfFile?: { fileId: string; name: string } | null;
  imageFiles?: { fileId: string; name: string }[];
  marksAwarded?: number | null;
  teacherFeedback?: string;
  status: string;
  updatedAt: string;
}

interface PendingStudent {
  id: string;
  name: string;
  classLevel: number;
  stream?: string | null;
  mobile: string;
}

export function AssignmentsManager({
  assignments,
  onRefresh,
}: {
  assignments: AdminAssignment[];
  onRefresh: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [totalMarks, setTotalMarks] = useState(20);
  const [allowedFormats, setAllowedFormats] = useState<string[]>([
    "long",
    "images",
  ]);
  const [attachments, setAttachments] = useState<
    { fileId: string; name: string; mimeType: string }[]
  >([]);
  const [mcqs, setMcqs] = useState([
    { question: "", options: ["", "", "", ""], correctIndex: 0, marks: 1 },
  ]);

  const [classes, setClasses] = useState<number[]>([]);
  const [streams, setStreams] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [customSubjects, setCustomSubjects] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdBanner, setCreatedBanner] = useState<AdminAssignment | null>(
    null
  );

  // Submissions Inspector Modal State
  const [inspectModal, setInspectModal] = useState<{
    assignment: AdminAssignment;
    submissions: SubmissionRecord[];
    pendingStudents: PendingStudent[];
  } | null>(null);
  const [inspectTab, setInspectTab] = useState<"submitted" | "pending">(
    "submitted"
  );
  const [gradeInputs, setGradeInputs] = useState<
    Record<string, { marks: string; feedback: string }>
  >({});

  const toggleFormat = (fmt: string) => {
    if (allowedFormats.includes(fmt)) {
      setAllowedFormats(allowedFormats.filter((f) => f !== fmt));
    } else {
      setAllowedFormats([...allowedFormats, fmt]);
    }
  };

  const handleAttachUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.file) {
      setAttachments((prev) => [...prev, data.file]);
    }
    e.target.value = "";
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCreatedBanner(null);
    setSubmitting(true);

    try {
      const cleanedMcqs = allowedFormats.includes("mcq")
        ? mcqs.filter((m) => m.question.trim())
        : [];

      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          dueDate: dueDate || null,
          totalMarks,
          allowedFormats,
          mcqs: cleanedMcqs,
          attachments,
          classes,
          streams,
          subjects,
          customSubjects,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create homework");

      setCreatedBanner({
        ...data.assignment,
        submittedCount: 0,
        targetStudentCount: 0,
      });
      setTitle("");
      setDescription("");
      setAttachments([]);
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create homework");
    } finally {
      setSubmitting(false);
    }
  };

  const openSubmissionsModal = async (a: AdminAssignment) => {
    const res = await fetch(`/api/assignments/${a.id}/submissions`);
    const data = await res.json();
    if (res.ok) {
      const initialGrades: Record<string, { marks: string; feedback: string }> =
        {};
      (data.submissions || []).forEach((s: SubmissionRecord) => {
        initialGrades[s.id] = {
          marks: s.marksAwarded !== null && s.marksAwarded !== undefined ? String(s.marksAwarded) : "",
          feedback: s.teacherFeedback || "",
        };
      });
      setGradeInputs(initialGrades);
      setInspectModal({
        assignment: a,
        submissions: data.submissions || [],
        pendingStudents: data.pendingStudents || [],
      });
    }
  };

  const handleSaveGrade = async (assignmentId: string, submissionId: string) => {
    const input = gradeInputs[submissionId];
    if (!input) return;
    await fetch(`/api/assignments/${assignmentId}/submissions`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId,
        marksAwarded: input.marks === "" ? null : Number(input.marks),
        teacherFeedback: input.feedback,
      }),
    });
    if (inspectModal) {
      openSubmissionsModal(inspectModal.assignment);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this assignment and all its submissions?")) return;
    await fetch(`/api/assignments/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const buildAssignmentWhatsAppText = (a: AdminAssignment) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const allSub = [...(a.subjects || []), ...(a.customSubjects || [])].join(
      ", "
    );
    return `📝 *New Tuition Homework / Assignment*\n\n*Title:* ${a.title}\n*Class:* ${a.classes.join(
      ", "
    )}\n*Subject:* ${allSub}\n*Marks:* ${a.totalMarks}${
      a.dueDate
        ? `\n*Due Date:* ${new Date(a.dueDate).toLocaleDateString("en-IN")}`
        : ""
    }\n*Formats:* ${a.allowedFormats
      .join(", ")
      .toUpperCase()}\n*Submitted So Far:* ${a.submittedCount} / ${
      a.targetStudentCount || "—"
    }\n\n👉 *Complete & Submit here:*\n${origin}/student?tab=assignments`;
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleCreate}
        className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6"
      >
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Give Homework / Assignment
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Supports MCQ, Long Answer, PDF upload, and up to 30 notebook photos!
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {createdBanner && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
              <CheckCircle2 className="h-5 w-5" />
              <span>Homework published &amp; students notified!</span>
            </div>
            <a
              href={buildWhatsAppShareUrl(
                buildAssignmentWhatsAppText(createdBanner)
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Send Homework Link to WhatsApp
            </a>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="block text-sm font-bold text-slate-800">
              Assignment Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Exercise 4.2 Quadratic Equations Homework"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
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
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-bold text-slate-800">
            Homework Questions / Instructions
          </label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write questions or instructions for students..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Allowed Submission Formats */}
        <div className="space-y-2">
          <label className="block text-sm font-extrabold text-slate-900">
            How Should Students Submit? (Checkbox) *
          </label>
          <div className="flex flex-wrap gap-2">
            {ASSIGNMENT_FORMATS.map((fmt) => {
              const checked = allowedFormats.includes(fmt.value);
              return (
                <button
                  key={fmt.value}
                  type="button"
                  onClick={() => toggleFormat(fmt.value)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold ${
                    checked
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                      checked
                        ? "border-white bg-white text-amber-600"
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

        {/* Optional Attachment */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
            <Upload className="h-4 w-4" />
            Attach Question PDF / Image (Optional)
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={handleAttachUpload}
              className="hidden"
            />
          </label>
          {attachments.map((att, i) => (
            <span
              key={att.fileId}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700"
            >
              <FileText className="h-3.5 w-3.5" />
              {att.name}
              <button
                type="button"
                onClick={() =>
                  setAttachments((p) => p.filter((_, idx) => idx !== i))
                }
              >
                <X className="h-3.5 w-3.5 text-rose-500" />
              </button>
            </span>
          ))}
        </div>

        {/* MCQ Builder if MCQ format enabled */}
        {allowedFormats.includes("mcq") && (
          <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-amber-950">
                Homework MCQ Questions
              </h4>
              <button
                type="button"
                onClick={() =>
                  setMcqs((prev) => [
                    ...prev,
                    {
                      question: "",
                      options: ["", "", "", ""],
                      correctIndex: 0,
                      marks: 1,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add MCQ
              </button>
            </div>
            {mcqs.map((q, qIdx) => (
              <div
                key={qIdx}
                className="rounded-xl border border-slate-200 bg-white p-3 space-y-2"
              >
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) => {
                    const next = [...mcqs];
                    next[qIdx].question = e.target.value;
                    setMcqs(next);
                  }}
                  placeholder={`MCQ ${qIdx + 1}`}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`hw-mcq-${qIdx}`}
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
                        className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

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

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-md hover:from-amber-600 hover:to-orange-600 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {submitting
            ? "Creating Assignment..."
            : "Assign Homework & Notify Students"}
        </button>
      </form>

      {/* Existing Assignments List */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-slate-900">
          Active Assignments &amp; Submission Tracker ({assignments.length})
        </h3>
        {assignments.length === 0 ? (
          <p className="text-sm text-slate-500">No assignments created yet.</p>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => (
              <div
                key={a.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                      Class {a.classes.join(", ")}
                    </span>
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                      {[...(a.subjects || []), ...(a.customSubjects || [])].join(
                        ", "
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      <Users className="h-3 w-3" />
                      {a.submittedCount} / {a.targetStudentCount} Submitted
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {a.title}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openSubmissionsModal(a)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Check Submissions ({a.submittedCount})
                  </button>
                  <a
                    href={buildWhatsAppShareUrl(buildAssignmentWhatsAppText(a))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Send Link on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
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

      {/* Submissions Inspector Modal */}
      {inspectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {inspectModal.assignment.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {inspectModal.submissions.length} Submitted •{" "}
                  {inspectModal.pendingStudents.length} Pending
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectModal(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex gap-2 border-b border-slate-100 px-6 py-3">
              <button
                type="button"
                onClick={() => setInspectTab("submitted")}
                className={`rounded-xl px-4 py-2 text-xs font-bold ${
                  inspectTab === "submitted"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Submitted ({inspectModal.submissions.length})
              </button>
              <button
                type="button"
                onClick={() => setInspectTab("pending")}
                className={`rounded-xl px-4 py-2 text-xs font-bold ${
                  inspectTab === "pending"
                    ? "bg-rose-600 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Not Submitted Yet ({inspectModal.pendingStudents.length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {inspectTab === "submitted" ? (
                inspectModal.submissions.length === 0 ? (
                  <p className="text-center text-sm text-slate-500 py-8">
                    No student has submitted yet.
                  </p>
                ) : (
                  inspectModal.submissions.map((sub) => (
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
                          className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                            sub.status === "graded"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {sub.status === "graded"
                            ? `Marks: ${sub.marksAwarded ?? 0}`
                            : "Needs Review"}
                        </span>
                      </div>

                      {sub.longAnswer && (
                        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-800 whitespace-pre-wrap">
                          {sub.longAnswer}
                        </div>
                      )}

                      {sub.pdfFile && (
                        <a
                          href={`/api/files/${sub.pdfFile.fileId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700"
                        >
                          <FileText className="h-4 w-4" />
                          Open Submitted PDF: {sub.pdfFile.name}
                        </a>
                      )}

                      {sub.imageFiles && sub.imageFiles.length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-slate-600 mb-2">
                            Uploaded Photos ({sub.imageFiles.length})
                          </p>
                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {sub.imageFiles.map((img) => (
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
                                  className="h-full w-full object-cover hover:scale-105 transition-transform"
                                />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                        <input
                          type="number"
                          placeholder="Marks"
                          value={gradeInputs[sub.id]?.marks || ""}
                          onChange={(e) =>
                            setGradeInputs((prev) => ({
                              ...prev,
                              [sub.id]: {
                                ...prev[sub.id],
                                marks: e.target.value,
                              },
                            }))
                          }
                          className="w-24 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Remark / Feedback for student"
                          value={gradeInputs[sub.id]?.feedback || ""}
                          onChange={(e) =>
                            setGradeInputs((prev) => ({
                              ...prev,
                              [sub.id]: {
                                ...prev[sub.id],
                                feedback: e.target.value,
                              },
                            }))
                          }
                          className="flex-1 min-w-[180px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveGrade(inspectModal.assignment.id, sub.id)
                          }
                          className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Save Marks
                        </button>
                      </div>
                    </div>
                  ))
                )
              ) : inspectModal.pendingStudents.length === 0 ? (
                <p className="text-center text-sm text-emerald-700 font-bold py-8">
                  All target students have submitted this homework!
                </p>
              ) : (
                <div className="space-y-2">
                  {inspectModal.pendingStudents.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {st.name} (Class {st.classLevel}
                          {st.stream ? ` ${st.stream}` : ""})
                        </p>
                        <p className="text-xs text-slate-500">{st.mobile}</p>
                      </div>
                      <a
                        href={buildWhatsAppUrl(
                          st.mobile,
                          `Hello ${st.name}, please complete and submit your homework "${inspectModal.assignment.title}" on our tuition website.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Remind on WhatsApp
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
