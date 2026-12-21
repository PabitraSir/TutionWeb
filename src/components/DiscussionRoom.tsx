"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Send,
  MessageSquare,
  User,
  ShieldCheck,
  Trash2,
  RefreshCw,
} from "lucide-react";
import { CLASS_LEVELS } from "@/lib/constants";
import { mergeMessagesUnique } from "@/lib/dsa-utils";

export interface DiscussionMsg {
  id: string;
  classLevel: number;
  senderId: string;
  senderRole: "student" | "admin";
  senderName: string;
  senderAvatar?: string;
  senderStream?: string | null;
  text: string;
  createdAt: string;
}

export function DiscussionRoom({
  role,
  currentUserId,
  initialClassLevel,
  isPreview = false,
  previewMessages = [],
}: {
  role: "student" | "admin";
  currentUserId: string;
  initialClassLevel: number;
  isPreview?: boolean;
  previewMessages?: DiscussionMsg[];
}) {
  const [selectedClass, setSelectedClass] = useState(initialClassLevel);
  const [messages, setMessages] = useState<DiscussionMsg[]>(
    isPreview ? previewMessages : []
  );
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(!isPreview);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const latestTimeRef = useRef<string | null>(null);

  useEffect(() => {
    if (messages.length > 0) {
      latestTimeRef.current = messages[messages.length - 1].createdAt;
    } else {
      latestTimeRef.current = null;
    }
  }, [messages]);

  const pollNewMessages = useCallback(async () => {
    if (isPreview) return;
    if (typeof document !== "undefined" && document.hidden) return;
    const afterParam = latestTimeRef.current
      ? `&after=${encodeURIComponent(latestTimeRef.current)}`
      : "";
    try {
      const res = await fetch(
        `/api/discussion?classLevel=${selectedClass}${afterParam}`
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages) && data.messages.length > 0) {
        setMessages((prev) => mergeMessagesUnique(prev, data.messages));
      }
    } catch {
      // Ignore transient poll failure
    }
  }, [isPreview, selectedClass]);

  useEffect(() => {
    if (isPreview) return;
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/discussion?classLevel=${selectedClass}`);
        const data = await res.json();
        if (active && res.ok) {
          setMessages(data.messages || []);
          setHasMore(Boolean(data.hasMore));
          setTimeout(() => {
            listEndRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 80);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [isPreview, selectedClass]);

  useEffect(() => {
    if (isPreview) return;
    const timer = setInterval(pollNewMessages, 5000);
    return () => clearInterval(timer);
  }, [isPreview, pollNewMessages]);

  const handleLoadOlder = async () => {
    if (messages.length === 0 || loadingOlder || isPreview) return;
    setLoadingOlder(true);
    try {
      const oldest = messages[0].createdAt;
      const res = await fetch(
        `/api/discussion?classLevel=${selectedClass}&before=${encodeURIComponent(
          oldest
        )}`
      );
      const data = await res.json();
      if (res.ok && Array.isArray(data.messages)) {
        setMessages((prev) => mergeMessagesUnique(data.messages, prev));
        setHasMore(Boolean(data.hasMore));
      }
    } finally {
      setLoadingOlder(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    if (isPreview) {
      const demoMsg: DiscussionMsg = {
        id: `demo-${Date.now()}`,
        classLevel: selectedClass,
        senderId: currentUserId,
        senderRole: role,
        senderName: role === "admin" ? "Academic Coach" : "Rohan Kalita",
        senderAvatar: "",
        senderStream: null,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, demoMsg]);
      setText("");
      setTimeout(
        () => listEndRef.current?.scrollIntoView({ behavior: "smooth" }),
        50
      );
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/discussion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: selectedClass,
          text: trimmed,
        }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => mergeMessagesUnique(prev, [data.message]));
        setText("");
        setTimeout(
          () => listEndRef.current?.scrollIntoView({ behavior: "smooth" }),
          50
        );
      }
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (isPreview) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      return;
    }
    const res = await fetch(`/api/discussion/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col h-[72vh] min-h-[480px]">
      {/* Header */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-amber-50 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shrink-0">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                Class {selectedClass} Discussion Group
              </h2>
              <p className="text-xs text-slate-600">
                Only Class {selectedClass} students &amp; Academic Coach can
                read and chat here
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => pollNewMessages()}
            title="Refresh Messages"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {/* Admin Class Room Switcher */}
        {role === "admin" && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {CLASS_LEVELS.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => {
                  if (cls !== selectedClass) {
                    setLoading(true);
                    setSelectedClass(cls);
                  }
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                  selectedClass === cls
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-indigo-300"
                }`}
              >
                Class {cls} Group
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 bg-slate-50/70">
        {hasMore && (
          <div className="text-center">
            <button
              type="button"
              onClick={handleLoadOlder}
              disabled={loadingOlder}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
            >
              {loadingOlder ? "Loading..." : "Load Earlier Messages"}
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading Class {selectedClass} chat...
          </div>
        ) : messages.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-sm font-bold text-slate-600">
              No messages in Class {selectedClass} group yet.
            </p>
            <p className="text-xs text-slate-500">
              Ask a question or say Hello to your classmates &amp; Coach!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            const isCoach = msg.senderRole === "admin";
            const canDelete = role === "admin" || isMine;

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${
                  isMine ? "flex-row-reverse" : ""
                }`}
              >
                {/* Avatar */}
                <div
                  className={`h-9 w-9 overflow-hidden rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    isCoach
                      ? "border-amber-300 bg-amber-100 text-amber-700"
                      : "border-indigo-200 bg-white text-indigo-500"
                  }`}
                >
                  {isCoach ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : msg.senderAvatar ? (
                    <img
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                </div>

                {/* Bubble */}
                <div
                  className={`max-w-[78%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-xs space-y-1 ${
                    isCoach
                      ? "border border-amber-200 bg-amber-50 text-slate-900"
                      : isMine
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-white text-slate-900"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs font-extrabold ${
                        isCoach
                          ? "text-amber-800"
                          : isMine
                          ? "text-indigo-100"
                          : "text-slate-900"
                      }`}
                    >
                      {msg.senderName}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isCoach
                          ? "bg-amber-200/80 text-amber-900"
                          : isMine
                          ? "bg-white/20 text-white"
                          : "bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      {isCoach
                        ? "Academic Coach"
                        : `Class ${msg.classLevel}${
                            msg.senderStream ? ` • ${msg.senderStream}` : ""
                          }`}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(msg.id)}
                        title="Delete message"
                        className={`ml-auto rounded p-0.5 opacity-70 hover:opacity-100 ${
                          isMine && !isCoach
                            ? "text-indigo-100 hover:text-white"
                            : "text-slate-400 hover:text-rose-600"
                        }`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                    {msg.text}
                  </p>

                  <p
                    className={`text-[10px] ${
                      isMine && !isCoach ? "text-indigo-200" : "text-slate-400"
                    }`}
                  >
                    {new Date(msg.createdAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={listEndRef} />
      </div>

      {/* Message Input */}
      <form
        onSubmit={handleSend}
        className="border-t border-slate-200 bg-white p-3 sm:p-4 flex items-center gap-2.5"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Write a message to Class ${selectedClass} group...`}
          maxLength={1500}
          className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">
            {sending ? "Sending..." : "Send"}
          </span>
        </button>
      </form>
    </div>
  );
}
