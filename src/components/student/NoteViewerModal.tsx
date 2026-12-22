"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  ExternalLink,
  Download,
  CheckCircle2,
  XCircle,
  BookOpen,
} from "lucide-react";
import { getYouTubeEmbedUrl } from "@/lib/constants";
import { RichNoteRenderer } from "@/components/student/RichNoteRenderer";

export interface NoteItem {
  id: string;
  title: string;
  description: string;
  noteType: "text" | "video" | "pdf" | "audio" | "image" | "mcq" | "link";
  contentText: string;
  mediaFiles: { fileId: string; name: string; mimeType: string; size?: number }[];
  externalLink: string;
  linkPlatform: string;
  mcqs: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation?: string;
  }[];
  classes: number[];
  streams: string[];
  subjects: string[];
  customSubjects: string[];
  createdAt: string;
}

export function NoteViewerModal({
  note,
  onClose,
}: {
  note: NoteItem | null;
  onClose: () => void;
}) {
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [checkedMcqs, setCheckedMcqs] = useState(false);

  if (!note) return null;

  const allSubjects = [...(note.subjects || []), ...(note.customSubjects || [])];
  const ytEmbed =
    note.externalLink && note.linkPlatform === "youtube"
      ? getYouTubeEmbedUrl(note.externalLink)
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 sm:p-6 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4 bg-slate-50/70">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              {allSubjects.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700"
                >
                  {s}
                </span>
              ))}
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 uppercase">
                {note.noteType}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {note.title}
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

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {note.description && (
            <p className="text-sm text-slate-600 bg-amber-50 border border-amber-100 rounded-2xl p-3.5">
              {note.description}
            </p>
          )}

          {note.contentText && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3 border-b border-slate-100 pb-2">
                <BookOpen className="h-4 w-4" />
                Written Note
              </div>
              <RichNoteRenderer content={note.contentText} />
            </div>
          )}

          {/* Media Files */}
          {note.mediaFiles && note.mediaFiles.length > 0 && (
            <div className="space-y-4">
              {note.mediaFiles.map((file) => {
                const fileUrl = `/api/files/${file.fileId}`;
                if (file.mimeType.startsWith("image/")) {
                  return (
                    <div
                      key={file.fileId}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                    >
                      <img
                        src={fileUrl}
                        alt={file.name}
                        className="w-full max-h-[520px] object-contain mx-auto"
                      />
                      <div className="flex items-center justify-between bg-white px-4 py-2 text-xs text-slate-600 border-t border-slate-100">
                        <span className="truncate">{file.name}</span>
                        <a
                          href={fileUrl}
                          download={file.name}
                          className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      </div>
                    </div>
                  );
                }

                if (file.mimeType.startsWith("audio/")) {
                  return (
                    <div
                      key={file.fileId}
                      className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2"
                    >
                      <p className="text-xs font-bold text-indigo-900">
                        Audio Explanation: {file.name}
                      </p>
                      <audio controls className="w-full" src={fileUrl} />
                    </div>
                  );
                }

                if (file.mimeType.startsWith("video/")) {
                  return (
                    <div
                      key={file.fileId}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-black"
                    >
                      <video
                        controls
                        className="w-full max-h-[420px]"
                        src={fileUrl}
                      />
                    </div>
                  );
                }

                // PDF or other document
                return (
                  <div
                    key={file.fileId}
                    className="rounded-2xl border border-slate-200 overflow-hidden"
                  >
                    <div className="flex items-center justify-between bg-slate-100 px-4 py-3">
                      <span className="text-sm font-bold text-slate-800 truncate">
                        {file.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open Full
                        </a>
                        <a
                          href={fileUrl}
                          download={file.name}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Save PDF
                        </a>
                      </div>
                    </div>
                    {file.mimeType === "application/pdf" && (
                      <iframe
                        src={fileUrl}
                        className="h-96 w-full bg-white"
                        title={file.name}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* External Link (YouTube / Facebook / Image / Video) */}
          {note.externalLink && (
            <div className="space-y-3">
              {ytEmbed && (
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 bg-black">
                  <iframe
                    src={ytEmbed}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={note.title}
                  />
                </div>
              )}
              {note.linkPlatform === "image" && (
                <img
                  src={note.externalLink}
                  alt={note.title}
                  className="max-h-96 w-full rounded-2xl object-contain border border-slate-200"
                />
              )}
              {note.linkPlatform === "video" && (
                <video
                  controls
                  src={note.externalLink}
                  className="w-full max-h-96 rounded-2xl bg-black"
                />
              )}
              <a
                href={note.externalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-100 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Open {note.linkPlatform ? note.linkPlatform.toUpperCase() : "External"} Link
              </a>
            </div>
          )}

          {/* Practice MCQs inside Note */}
          {note.mcqs && note.mcqs.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5">
              <h4 className="text-base font-extrabold text-slate-900">
                Practice MCQ Questions ({note.mcqs.length})
              </h4>
              {note.mcqs.map((q, qIdx) => {
                const chosen = mcqAnswers[qIdx];
                return (
                  <div
                    key={qIdx}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5"
                  >
                    <p className="text-sm font-bold text-slate-900">
                      Q{qIdx + 1}. {q.question}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const isChosen = chosen === oIdx;
                        const isRight = q.correctIndex === oIdx;
                        let cls =
                          "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300";
                        if (checkedMcqs) {
                          if (isRight) {
                            cls =
                              "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                          } else if (isChosen && !isRight) {
                            cls =
                              "border-rose-400 bg-rose-50 text-rose-800";
                          }
                        } else if (isChosen) {
                          cls =
                            "border-indigo-600 bg-indigo-50 text-indigo-900 font-bold";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={checkedMcqs}
                            onClick={() =>
                              setMcqAnswers((prev) => ({
                                ...prev,
                                [qIdx]: oIdx,
                              }))
                            }
                            className={`flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left text-sm transition-all ${cls}`}
                          >
                            <span>{opt}</span>
                            {checkedMcqs && isRight && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            )}
                            {checkedMcqs && isChosen && !isRight && (
                              <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {checkedMcqs && q.explanation && (
                      <p className="text-xs text-indigo-700 bg-indigo-50 rounded-xl p-2.5">
                        Explanation: {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}

              {!checkedMcqs ? (
                <button
                  type="button"
                  onClick={() => setCheckedMcqs(true)}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  Check My Answers
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMcqAnswers({});
                    setCheckedMcqs(false);
                  }}
                  className="rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                >
                  Practice Again
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
