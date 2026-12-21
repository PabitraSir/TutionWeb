"use client";

import Link from "next/link";
import { MessageCircle, Phone, HeartHandshake } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/constants";

export function Footer({ siteName }: { siteName?: string }) {
  const waUrl = buildWhatsAppUrl(
    siteConfig.whatsappNumberRaw,
    "Hello Academic Coach, I need help with my tuition classes."
  );

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <BrandLogo siteName={siteName} />
            <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
              {siteConfig.tagline}. Built specially so every student—from Class 6
              to Class 12—can learn comfortably at home.
            </p>
            <p className="text-xs font-medium text-indigo-700 bg-indigo-50 inline-block px-3 py-1 rounded-full">
              {siteConfig.taglineAssamese}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/register" className="hover:text-indigo-600 transition-colors">
                  Student Registration (Sign Up)
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-indigo-600 transition-colors">
                  Student & Teacher Login
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-indigo-600 transition-colors">
                  About Our Tuition
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-indigo-600 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-indigo-600 transition-colors">
                  Contact Information
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Contact Academic Coach
            </h3>
            <p className="text-sm text-slate-600">
              Need help registering or have doubts in notes? Message your Coach directly:
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                {siteConfig.whatsappDisplay}
              </a>
              <a
                href={`tel:+${siteConfig.whatsappNumberRaw}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <Phone className="h-4 w-4" />
                Call Coach
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {siteName || siteConfig.name}. All rights
            reserved.
          </p>
          <p className="inline-flex items-center gap-1.5">
            <HeartHandshake className="h-3.5 w-3.5 text-indigo-500" />
            Designed for Assam & English-medium Class 6–12 learners
          </p>
        </div>
      </div>
    </footer>
  );
}
