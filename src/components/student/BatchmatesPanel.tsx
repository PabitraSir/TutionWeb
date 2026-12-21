"use client";

import { useMemo, useState } from "react";
import { Users, Search, User, School } from "lucide-react";
import { PrefixSearchIndex } from "@/lib/dsa-utils";

export interface BatchmateItem {
  id: string;
  name: string;
  schoolName?: string;
  classLevel: number;
  stream?: string | null;
  avatar?: string;
}

const PAGE_SIZE = 24;

export function BatchmatesPanel({
  batchmates,
  classLevel,
  currentUserId,
}: {
  batchmates: BatchmateItem[];
  classLevel: number;
  currentUserId: string;
}) {
  const [query, setQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  // Build Prefix Trie once when batchmates list changes for instant O(L) search
  const searchIndex = useMemo(
    () =>
      new PrefixSearchIndex(batchmates, (b) => [
        b.name,
        b.schoolName || "",
        b.stream || "",
      ]),
    [batchmates]
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return batchmates;
    return searchIndex.search(query);
  }, [batchmates, query, searchIndex]);

  const visibleItems = useMemo(
    () => filtered.slice(0, visibleLimit),
    [filtered, visibleLimit]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 shrink-0">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Class {classLevel} Batchmates ({batchmates.length})
            </h2>
            <p className="text-xs text-slate-500">
              All registered Class {classLevel} classmates studying with you
            </p>
          </div>
        </div>

        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder="Search name or school..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
          <Users className="mx-auto h-10 w-10 text-slate-300 mb-3" />
          <p className="text-base font-bold text-slate-700">
            No Class {classLevel} batchmates found.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((mate) => {
              const isMe = mate.id === currentUserId;
              return (
                <div
                  key={mate.id}
                  className={`flex items-center gap-3.5 rounded-2xl border p-4 transition-all ${
                    isMe
                      ? "border-indigo-300 bg-indigo-50/70"
                      : "border-slate-200 bg-white hover:border-indigo-200 hover:shadow-xs"
                  }`}
                >
                  <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-indigo-100 bg-indigo-50 flex items-center justify-center shrink-0">
                    {mate.avatar ? (
                      <img
                        src={mate.avatar}
                        alt={mate.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-7 w-7 text-indigo-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {mate.name}
                      </h3>
                      {isMe && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white shrink-0">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-indigo-700">
                      Class {mate.classLevel}
                      {mate.stream ? ` • ${mate.stream}` : ""}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-600 truncate max-w-full">
                      <School className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {mate.schoolName || "School not added"}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                className="rounded-xl border border-indigo-200 bg-white px-5 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
              >
                Show More ({filtered.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
