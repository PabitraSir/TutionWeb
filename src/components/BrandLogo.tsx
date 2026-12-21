"use client";

import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

interface BrandLogoProps {
  siteName?: string;
  compact?: boolean;
  href?: string;
}

export function BrandLogo({
  siteName = siteConfig.name,
  compact = false,
  href = "/",
}: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 focus:outline-none"
    >
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 shadow-md shadow-indigo-500/25 transition-transform duration-300 group-hover:scale-105">
        {siteConfig.logoUrl ? (
          <img
            src={siteConfig.logoUrl}
            alt={siteName}
            className="h-8 w-8 rounded-lg object-contain"
          />
        ) : (
          <svg
            viewBox="0 0 36 36"
            className="h-6 w-6 text-white"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M18 5L4 12L18 19L32 12L18 5Z"
              fill="#FBBF24"
              stroke="#FEF3C7"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 15.5V23.5C8.5 26.5 12.8 29 18 29C23.2 29 27.5 26.5 27.5 23.5V15.5L18 20.5L8.5 15.5Z"
              fill="currentColor"
              fillOpacity="0.92"
            />
            <circle cx="29.5" cy="22" r="2" fill="#FBBF24" />
          </svg>
        )}
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight whitespace-nowrap">
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-indigo-700 transition-colors">
            {siteName}
          </span>
          <span className="text-[11px] font-medium text-slate-500 hidden sm:block">
            Class 6 – 12 Digital Classroom
          </span>
        </div>
      )}
    </Link>
  );
}
