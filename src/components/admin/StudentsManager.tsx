"use client";

import { useMemo, useState } from "react";
import {
  Search,
  UserPlus,
  MessageCircle,
  Trash2,
  KeyRound,
  Copy,
  Check,
  User,
  X,
  Share2,
} from "lucide-react";
import {
  CLASS_LEVELS,
  STREAMS,
  buildWhatsAppShareUrl,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { siteConfig } from "@/lib/site-config";
import { PrefixSearchIndex } from "@/lib/dsa-utils";

export interface RegisteredStudent {
  id: string;
  name: string;
  schoolName?: string;
  classLevel: number;
  stream?: string | null;
  mobile: string;
  avatar?: string;
  registeredByTeacher: boolean;
  assignmentsSubmitted: number;
  testsAttempted: number;
  createdAt: string;
}

export function StudentsManager({
  students,
  onRefresh,
}: {
  students: RegisteredStudent[];
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [visibleLimit, setVisibleLimit] = useState(30);
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Manual Teacher Registration Modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSchool, setNewSchool] = useState("");
  const [newClass, setNewClass] = useState<number>(10);
  const [newStream, setNewStream] = useState("Science");
  const [newMobile, setNewMobile] = useState("");
  const [newPin, setNewPin] = useState("1234");
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState("");

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const registerUrl = `${origin}/register`;

  const inviteWhatsAppMessage = `${siteConfig.inviteMessage.englishBody}\n\n${siteConfig.inviteMessage.assameseBody}\n\n👉 Register Here:\n${registerUrl}`;

  // Fast O(L) Trie search index across name, mobile, and schoolName
  const studentTrie = useMemo(
    () =>
      new PrefixSearchIndex(students, (s) => [
        s.name,
        s.mobile,
        s.schoolName || "",
      ]),
    [students]
  );

  const filtered = useMemo(() => {
    const base = search.trim() ? studentTrie.search(search) : students;
    if (classFilter === "all") return base;
    const targetCls = Number(classFilter);
    return base.filter((s) => s.classLevel === targetCls);
  }, [students, studentTrie, search, classFilter]);

  const visibleStudents = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  const handleManualRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");
    setSaving(true);
    try {
      const res = await fetch("/api/auth/student-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          schoolName: newSchool,
          classLevel: newClass,
          stream: newClass >= 11 ? newStream : null,
          mobile: newMobile,
          pin: newPin || "1234",
          registeredByTeacher: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register student");

      setAddOpen(false);
      setNewName("");
      setNewSchool("");
      setNewMobile("");
      setNewPin("1234");
      onRefresh();
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Error");
    } finally {
      setSaving(false);
    }
  };

  const handleResetPin = async (s: RegisteredStudent) => {
    const pin = prompt(`Enter new 4-digit PIN for ${s.name}:`, "1234");
    if (!pin) return;
    await fetch(`/api/students/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetPin: pin }),
    });
    alert(`PIN updated for ${s.name} to ${pin}`);
  };

  const handleDelete = async (s: RegisteredStudent) => {
    if (!confirm(`Remove student ${s.name}?`)) return;
    await fetch(`/api/students/${s.id}`, { method: "DELETE" });
    onRefresh();
  };

  return (
    <div className="space-y-6">
      {/* First-Time Student Invitation Card */}
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-indigo-50 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-800">
              <Share2 className="h-3.5 w-3.5" />
              First-Time Student Signup Invite Link (Assamese + English)
            </span>
            <p className="text-sm font-bold text-slate-900">
              {siteConfig.inviteMessage.englishBody}
            </p>
            <p className="text-xs font-semibold text-indigo-900">
              {siteConfig.inviteMessage.assameseBody}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(inviteWhatsAppMessage);
                setCopiedInvite(true);
                setTimeout(() => setCopiedInvite(false), 2000);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              {copiedInvite ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copiedInvite ? "Copied!" : "Copy Invite Message"}
            </button>
            <a
              href={buildWhatsAppShareUrl(inviteWhatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Send Invite to All Students (WhatsApp)
            </a>
          </div>
        </div>
      </div>

      {/* Filters & Manual Register Button */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              All Registered Students ({filtered.length})
            </h2>
            <p className="text-xs text-slate-500">
              View student details, homework activity, or register students
              manually when needed.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700"
          >
            <UserPlus className="h-4 w-4" />
            + Register Student Manually
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student by Name or Mobile..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700"
          >
            <option value="all">All Classes (6–12)</option>
            {CLASS_LEVELS.map((c) => (
              <option key={c} value={c}>
                Class {c}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No students found matching your filters.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleStudents.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-full border border-indigo-200 bg-white flex items-center justify-center shrink-0">
                      {s.avatar ? (
                        <img
                          src={s.avatar}
                          alt={s.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-6 w-6 text-indigo-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-slate-900 truncate">
                        {s.name}
                      </h4>
                      <p className="text-xs font-bold text-indigo-700">
                        Class {s.classLevel}
                        {s.stream ? ` • ${s.stream}` : ""}
                      </p>
                      {s.schoolName && (
                        <p className="text-xs text-slate-600 truncate">
                          {s.schoolName}
                        </p>
                      )}
                      <p className="text-xs text-slate-500">{s.mobile}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-[11px] font-bold text-slate-600 border border-slate-100">
                    <span>HW: {s.assignmentsSubmitted}</span>
                    <span>Tests: {s.testsAttempted}</span>
                    {s.registeredByTeacher && (
                      <span className="text-amber-700">By Coach</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={buildWhatsAppUrl(
                        s.mobile,
                        `Hello ${s.name}, this is your Academic Coach.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => handleResetPin(s)}
                      title="Reset Student PIN"
                      className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      <KeyRound className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(s)}
                      title="Delete Student"
                      className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {filtered.length > visibleLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((v) => v + 30)}
                  className="rounded-xl border border-indigo-200 bg-white px-5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                >
                  Show More Students ({filtered.length - visibleLimit} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Teacher-Assisted Student Registration Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleManualRegister}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Register Student Manually
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {addError && (
              <p className="rounded-xl bg-rose-50 p-3 text-xs font-bold text-rose-700">
                {addError}
              </p>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Student Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                School / College Name
              </label>
              <input
                type="text"
                value={newSchool}
                onChange={(e) => setNewSchool(e.target.value)}
                placeholder="Enter School or College name"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Class *
                </label>
                <select
                  value={newClass}
                  onChange={(e) => setNewClass(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold"
                >
                  {CLASS_LEVELS.map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>
              </div>
              {newClass >= 11 && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">
                    Stream *
                  </label>
                  <select
                    value={newStream}
                    onChange={(e) => setNewStream(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-bold"
                  >
                    {STREAMS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Mobile No *
                </label>
                <input
                  type="tel"
                  required
                  value={newMobile}
                  onChange={(e) => setNewMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Login PIN
                </label>
                <input
                  type="text"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="1234"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Create Student Account"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
