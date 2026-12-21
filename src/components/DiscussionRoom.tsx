"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  // Tracks active room to prevent stale cross-class responses from ever rendering
  const activeClassRef = useRef<number>(selectedClass);

  useEffect(() => {
    activeClassRef.current = selectedClass;
  }, [selectedClass]);

  useEffect(() => {
    const classMsgs = messages.filter((m) => m.classLevel === selectedClass);
    if (classMsgs.length > 0) {
      latestTimeRef.current = classMsgs[classMsgs.length - 1].createdAt;
    } else {
      latestTimeRef.current = null;
    }
  }, [messages, selectedClass]);

  const pollNewMessages = useCallback(async () => {
    if (isPreview) return;
    if (typeof document !== "undefined" && document.hidden) return;
    const roomClass = selectedClass;
    const afterParam = latestTimeRef.current
      ? `&after=${encodeURIComponent(latestTimeRef.current)}`
      : "";
    try {
      const res = await fetch(
        `/api/discussion?classLevel=${roomClass}${afterParam}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (
        activeClassRef.current !== roomClass ||
        !res.ok ||
        !Array.isArray(data.messages) ||
        data.messages.length === 0
      ) {
        return;
      }
      const sameClassMsgs = (data.messages as DiscussionMsg[]).filter(
        (m) => m.classLevel === roomClass
      );
      if (sameClassMsgs.length > 0) {
        setMessages((prev) =>
          mergeMessagesUnique(
            prev.filter((m) => m.classLevel === roomClass),
            sameClassMsgs
          )
        );
      }
    } catch {
      // Ignore transient poll failure
    }
  }, [isPreview, selectedClass]);

  useEffect(() => {
    if (isPreview) return;
    const controller = new AbortController();
    const roomClass = selectedClass;

    async function load() {
      try {
        const res = await fetch(`/api/discussion?classLevel=${roomClass}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await res.json();
        if (
          !controller.signal.aborted &&
          activeClassRef.current === roomClass &&
          res.ok
        ) {
          const sameClassMsgs = ((data.messages || []) as DiscussionMsg[]).filter(
            (m) => m.classLevel === roomClass
          );
          setMessages(sameClassMsgs);
          setHasMore(Boolean(data.hasMore));
          setTimeout(() => {
            listEndRef.current?.scrollIntoView({ behavior: "smooth" });
          }, 80);
        }
      } catch {
        // Ignore aborted fetch on rapid room switch
      } finally {
        if (!controller.signal.aborted && activeClassRef.current === roomClass) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      controller.abort();
    };
  }, [isPreview, selectedClass]);

  useEffect(() => {
    if (isPreview) return;
    const timer = setInterval(pollNewMessages, 5000);
    return () => clearInterval(timer);
  }, [isPreview, pollNewMessages]);

  const visibleMessages = useMemo(
    () => messages.filter((m) => m.classLevel === selectedClass),
    [messages, selectedClass]
  );

  const handleClassSwitch = (cls: number) => {
    if (cls === selectedClass) return;
    // Clear previous room's messages & cursor immediately before switching
    latestTimeRef.current = null;
    setMessages([]);
    setHasMore(false);
    setLoading(true);
    setSelectedClass(cls);
  };

  const handleLoadOlder = async () => {
    if (visibleMessages.length === 0 || loadingOlder || isPreview) return;
    setLoadingOlder(true);
    const roomClass = selectedClass;
    try {
      const oldest = visibleMessages[0].createdAt;
      const res = await fetch(
        `/api/discussion?classLevel=${roomClass}&before=${encodeURIComponent(
          oldest
        )}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      if (
        activeClassRef.current === roomClass &&
        res.ok &&
        Array.isArray(data.messages)
      ) {
        const sameClassMsgs = (data.messages as DiscussionMsg[]).filter(
          (m) => m.classLevel === roomClass
        );
        setMessages((prev) =>
          mergeMessagesUnique(
            sameClassMsgs,
            prev.filter((m) => m.classLevel === roomClass)
          )
        );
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
    const roomClass = selectedClass;
    try {
      const res = await fetch("/api/discussion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          classLevel: roomClass,
          text: trimmed,
        }),
      });
      const data = await res.json();
      if (res.ok && data.message && activeClassRef.current === roomClass) {
        setMessages((prev) =>
          mergeMessagesUnique(
            prev.filter((m) => m.classLevel === roomClass),
            [data.message]
          )
        );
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
                onClick={() => handleClassSwitch(cls)}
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
        ) : visibleMessages.length === 0 ? (
          <div className="py-14 text-center space-y-2">
            <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
            <p className="text-sm font-bold text-slate-600">
              No messages in Class {selectedClass} group yet.
            </p>
            <p className="text-xs text-slate-500">
              Ask a question or say Hello to Class {selectedClass} classmates
              &amp; Academic Coach!
            </p>
          </div>
        ) : (
          visibleMessages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            const isCoach = msg.senderRole === "admin";
            const canDelete = role === "admin" || isMine;
            const showCoachCustomName =
              isCoach &&
              msg.senderName &&
              msg.senderName !== "Academic Coach" &&
              msg.senderName !== "Respected Tuition Sir";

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
                      ? "border-amber-400 bg-amber-100 text-amber-800"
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
                      ? "border-2 border-amber-300 bg-amber-50 text-slate-900"
                      : isMine
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-white text-slate-900"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs font-extrabold ${
                        isCoach
                          ? "text-amber-900"
                          : isMine
                          ? "text-indigo-100"
                          : "text-slate-900"
                      }`}
                    >
                      {isCoach
                        ? showCoachCustomName
                          ? msg.senderName
                          : "Academic Coach"
                        : msg.senderName}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isCoach
                          ? "bg-amber-500 text-white"
                          : isMine
                          ? "bg-white/20 text-white"
                          : "bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      {isCoach ? (
                        <>
                          <ShieldCheck className="h-2.5 w-2.5" />
                          Academic Coach
                        </>
                      ) : (
                        `Class ${msg.classLevel}${
                          msg.senderStream ? ` • ${msg.senderStream}` : ""
                        }`
                      )}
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
        className="border-t border-slate-200 bg-white p-3 sm:p-4 space-y-2"
      >
        {role === "admin" && (
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800 px-1">
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
            Replying in Class {selectedClass} Group as{" "}
            <span className="underline">Academic Coach</span>
          </div>
        )}
        <div className="flex items-center gap-2.5">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              role === "admin"
                ? `Reply to Class ${selectedClass} as Academic Coach...`
                : `Write a message to Class ${selectedClass} group...`
            }
            maxLength={1500}
            className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className={`inline-flex items-center gap-1.5 rounded-2xl px-5 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50 transition-colors ${
              role === "admin"
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">
              {sending ? "Sending..." : "Send"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
