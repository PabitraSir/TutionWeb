"use client";

import { useMemo, useSyncExternalStore } from "react";
import "katex/dist/katex.min.css";
import { formatNoteHtmlForDisplay } from "@/lib/rich-note-utils";

const subscribe = () => () => {};

/**
 * Safely renders rich HTML notes (Bold, Italic, Underline, Headings, Lists,
 * Tables, Sub/Superscript) along with KaTeX Math, Physics, and Chemistry
 * formulas, plus backward-compatible legacy plain-text notes.
 */
export function RichNoteRenderer({ content }: { content: string }) {
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const renderedHtml = useMemo(() => {
    if (!isClient || !content) return "";
    return formatNoteHtmlForDisplay(content);
  }, [isClient, content]);

  if (!content) return null;

  if (!isClient) {
    return (
      <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed text-slate-800">
        {content.replace(/<[^>]+>/g, " ")}
      </div>
    );
  }

  return (
    <div
      className="rich-note-content text-sm sm:text-base"
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}
