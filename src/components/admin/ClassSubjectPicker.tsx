"use client";

import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { CLASS_LEVELS, STREAMS, SUBJECTS } from "@/lib/constants";

interface ClassSubjectPickerProps {
  selectedClasses: number[];
  onChangeClasses: (classes: number[]) => void;
  selectedStreams: string[];
  onChangeStreams: (streams: string[]) => void;
  selectedSubjects: string[];
  onChangeSubjects: (subjects: string[]) => void;
  customSubjects: string[];
  onChangeCustomSubjects: (custom: string[]) => void;
}

export function ClassSubjectPicker({
  selectedClasses,
  onChangeClasses,
  selectedStreams,
  onChangeStreams,
  selectedSubjects,
  onChangeSubjects,
  customSubjects,
  onChangeCustomSubjects,
}: ClassSubjectPickerProps) {
  const [otherInput, setOtherInput] = useState("");

  const toggleClass = (cls: number) => {
    if (selectedClasses.includes(cls)) {
      onChangeClasses(selectedClasses.filter((c) => c !== cls));
    } else {
      onChangeClasses([...selectedClasses, cls].sort((a, b) => a - b));
    }
  };

  const toggleStream = (st: string) => {
    if (selectedStreams.includes(st)) {
      onChangeStreams(selectedStreams.filter((s) => s !== st));
    } else {
      onChangeStreams([...selectedStreams, st]);
    }
  };

  const toggleSubject = (sub: string) => {
    if (selectedSubjects.includes(sub)) {
      onChangeSubjects(selectedSubjects.filter((s) => s !== sub));
    } else {
      onChangeSubjects([...selectedSubjects, sub]);
    }
  };

  const addCustomSubject = () => {
    const trimmed = otherInput.trim();
    if (!trimmed) return;
    if (!customSubjects.includes(trimmed)) {
      onChangeCustomSubjects([...customSubjects, trimmed]);
    }
    setOtherInput("");
  };

  const hasSeniorClass =
    selectedClasses.includes(11) || selectedClasses.includes(12);

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
      {/* Class Checkboxes */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-extrabold text-slate-900">
            Select Class (Checkbox) *
          </label>
          <button
            type="button"
            onClick={() =>
              onChangeClasses(
                selectedClasses.length === CLASS_LEVELS.length
                  ? []
                  : [...CLASS_LEVELS]
              )
            }
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            {selectedClasses.length === CLASS_LEVELS.length
              ? "Clear All"
              : "Select All (6–12)"}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CLASS_LEVELS.map((cls) => {
            const checked = selectedClasses.includes(cls);
            return (
              <button
                key={cls}
                type="button"
                onClick={() => toggleClass(cls)}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition-all ${
                  checked
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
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
                Class {cls}
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Stream Checkboxes for 11 & 12 */}
      {hasSeniorClass && (
        <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
          <label className="block text-xs font-extrabold text-indigo-950">
            Stream for Class 11/12 (Leave unchecked for all streams)
          </label>
          <div className="flex flex-wrap gap-2">
            {STREAMS.map((st) => {
              const checked = selectedStreams.includes(st);
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => toggleStream(st)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    checked
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-indigo-200 bg-white text-slate-700"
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
                  {st}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Subject Checkboxes */}
      <div className="space-y-2.5">
        <label className="block text-sm font-extrabold text-slate-900">
          Select Subject (Checkbox) *
        </label>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((sub) => {
            const checked = selectedSubjects.includes(sub);
            return (
              <button
                key={sub}
                type="button"
                onClick={() => toggleSubject(sub)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-all ${
                  checked
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                <span
                  className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded border ${
                    checked
                      ? "border-white bg-white text-emerald-600"
                      : "border-slate-300"
                  }`}
                >
                  {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
                {sub}
              </button>
            );
          })}
        </div>

        {/* Others: write custom subject */}
        <div className="pt-2">
          <label className="block text-xs font-bold text-slate-600 mb-1.5">
            Others (Write custom subject name):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={otherInput}
              onChange={(e) => setOtherInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomSubject();
                }
              }}
              placeholder="e.g. Economics, Accountancy, Hindi..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomSubject}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          {customSubjects.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {customSubjects.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800"
                >
                  {c}
                  <button
                    type="button"
                    onClick={() =>
                      onChangeCustomSubjects(
                        customSubjects.filter((x) => x !== c)
                      )
                    }
                    className="hover:text-rose-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
