import type { Metadata } from "next";
import Link from "next/link";
import {
  Code2,
  ExternalLink,
  Globe,
  Linkedin,
  MessageCircle,
  Phone,
  ArrowLeft,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { buildWhatsAppUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Developer Information | GyanSetu Tuition Hub",
  robots: {
    index: false,
    follow: false,
  },
};

const DEVELOPER = {
  name: "Md Rakibul Islam",
  role: "Full-Stack Web & Mobile App Developer",
  linkedinUrl:
    "https://www.linkedin.com/in/md-rakibul-islam-494b13380?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  portfolioUrl: "https://my-portfolio-phi-ashen-25.vercel.app/",
  whatsappRaw: "918822509008",
  whatsappDisplay: "+91 88225 09008",
};

export default function DeveloperInfoPage() {
  const waUrl = buildWhatsAppUrl(
    DEVELOPER.whatsappRaw,
    "Hello Rakibul, I visited the Tuition Portal and wanted to connect with you regarding development."
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
                  <Code2 className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                    Developer Information
                  </span>
                  <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
                    {DEVELOPER.name}
                  </h1>
                  <p className="text-xs font-medium text-slate-500">
                    {DEVELOPER.role}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              This digital classroom platform, mobile web app, and backend
              architecture were designed and developed by{" "}
              <strong className="text-slate-900">{DEVELOPER.name}</strong>. For
              custom websites, Android apps, or technical support, connect using
              the verified links below:
            </p>

            <div className="grid gap-3">
              <a
                href={DEVELOPER.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      Developer Portfolio
                    </p>
                    <p className="text-xs text-slate-500 break-all">
                      {DEVELOPER.portfolioUrl}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
              </a>

              <a
                href={DEVELOPER.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 hover:border-sky-300 hover:bg-sky-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                    <Linkedin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      LinkedIn Profile
                    </p>
                    <p className="text-xs text-slate-500">
                      Md Rakibul Islam
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-slate-400" />
              </a>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      WhatsApp &amp; Direct Contact
                    </p>
                    <p className="text-xs font-semibold text-emerald-800">
                      {DEVELOPER.whatsappDisplay}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:+${DEVELOPER.whatsappRaw}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <Link
                href="/privacy-policy"
                className="inline-flex items-center gap-1 hover:text-indigo-600 font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Privacy Policy
              </Link>
              <Link href="/" className="hover:text-indigo-600 font-semibold">
                Home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
