"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  ClipboardCheck,
  Award,
  BellRing,
  Sparkles,
  ArrowRight,
  MessageCircle,
  UserPlus,
  LogIn,
  Headphones,
  FileText,
  Youtube,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdBanner } from "@/components/AdBanner";
import { AppDownloadButton } from "@/components/AppDownloadModal";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/constants";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: "easeOut" as const },
  }),
};

export default function HomePage() {
  const [siteName, setSiteName] = useState(siteConfig.name);
  const [tagline, setTagline] = useState(siteConfig.tagline);
  const [adsenseConfig, setAdsenseConfig] = useState({
    enabled: siteConfig.adsense.enabled,
    publisherId: siteConfig.adsense.publisherId,
  });
  const [apkConfig, setApkConfig] = useState({
    apkUrl: siteConfig.apkUrl,
    apkVersion: siteConfig.apkVersion,
  });

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) {
          setSiteName(d.settings.siteName || siteConfig.name);
          setTagline(d.settings.tagline || siteConfig.tagline);
          setAdsenseConfig({
            enabled: Boolean(d.settings.adsenseEnabled),
            publisherId: d.settings.adsensePublisherId || siteConfig.adsense.publisherId,
          });
          setApkConfig({
            apkUrl: d.settings.apkUrl || "",
            apkVersion: d.settings.apkVersion || "v1.0",
          });
        }
      })
      .catch(() => {});
  }, []);

  const features = [
    {
      icon: BookOpen,
      color: "bg-indigo-100 text-indigo-700",
      title: "Simple Daily Notes",
      desc: "Read Text notes, PDFs, Board Photos, Voice/Audio explanations & YouTube/Facebook video lessons in one clean place.",
    },
    {
      icon: ClipboardCheck,
      color: "bg-amber-100 text-amber-700",
      title: "Easy Homework Upload",
      desc: "Solve MCQs, type Long Answers, upload PDFs or up to 30 notebook photos directly from your phone camera.",
    },
    {
      icon: Award,
      color: "bg-emerald-100 text-emerald-700",
      title: "Smart Online Tests",
      desc: "Instant marks & feedback for MCQ tests! Short, Long & PDF question paper tests checked personally by your Academic Coach.",
    },
    {
      icon: BellRing,
      color: "bg-rose-100 text-rose-700",
      title: "Instant Mobile Alerts",
      desc: "Never miss a class update — receive mobile notifications as soon as your Academic Coach uploads new Notes, Homework, or Tests.",
    },
  ];

  const subjectsPreview = [
    "English",
    "Assamese",
    "General Science",
    "Social Science",
    "Mathematics",
    "Advanced Math",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
    "Alt English",
  ];

  const waContact = buildWhatsAppUrl(
    siteConfig.whatsappNumberRaw,
    "Hello Academic Coach, I visited our Tuition Website and want to join."
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar siteName={siteName} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/90 via-white to-slate-50 pt-10 pb-16 sm:pt-16 sm:pb-24">
          {/* Decorative animated blobs */}
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl animate-float-slow" />
          <div className="pointer-events-none absolute top-40 -left-24 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl animate-float-slow" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                <motion.div
                  initial="hidden"
                  animate="visible"
                  custom={0}
                  variants={fadeUp}
                  className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-1.5 text-xs font-bold text-indigo-700 shadow-xs"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Class 6 to 12 • Science, Arts &amp; Commerce
                </motion.div>

                <motion.h1
                  initial="hidden"
                  animate="visible"
                  custom={1}
                  variants={fadeUp}
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]"
                >
                  Learn Smarter Every Day with{" "}
                  <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    {siteName}
                  </span>
                </motion.h1>

                <motion.p
                  initial="hidden"
                  animate="visible"
                  custom={2}
                  variants={fadeUp}
                  className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl"
                >
                  {tagline}. Designed to be super simple for every student—even if
                  it&apos;s your first time using a study website.
                </motion.p>

                {/* Bilingual Welcome Card */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  custom={3}
                  variants={fadeUp}
                  className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/60 p-4 sm:p-5 shadow-xs"
                >
                  <p className="text-sm font-bold text-amber-900">
                    {siteConfig.inviteMessage.englishBody}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-indigo-900">
                    {siteConfig.inviteMessage.assameseBody}
                  </p>
                </motion.div>

                {/* Primary CTAs */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  custom={4}
                  variants={fadeUp}
                  className="flex flex-wrap items-center gap-3 pt-1"
                >
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-700 hover:to-violet-700 hover:-translate-y-0.5 transition-all"
                  >
                    <UserPlus className="h-5 w-5" />
                    Register as Student
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm sm:text-base font-bold text-slate-800 shadow-xs hover:bg-slate-50 hover:-translate-y-0.5 transition-all"
                  >
                    <LogIn className="h-5 w-5 text-indigo-600" />
                    Student Login
                  </Link>
                  <Link
                    href="/login?role=admin"
                    className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3.5 text-sm font-bold text-amber-800 hover:bg-amber-100 transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Coach (Admin) Login
                  </Link>
                  <AppDownloadButton
                    apkUrl={apkConfig.apkUrl}
                    apkVersion={apkConfig.apkVersion}
                  />
                </motion.div>
              </div>

              {/* Right Hero Visual Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="lg:col-span-5"
              >
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl shadow-indigo-900/5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                        <GraduationCap className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900">
                          Inside Your Student Portal
                        </h2>
                        <p className="text-xs text-slate-500">
                          Works smoothly on Mobile &amp; Computer
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      Easy UI
                    </span>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center gap-3.5 rounded-2xl bg-indigo-50/80 p-3.5">
                      <FileText className="h-5 w-5 text-indigo-600 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Notes: Text, PDF, Images &amp; Audio
                        </p>
                        <p className="text-xs text-slate-600">
                          Listen to your Coach&apos;s voice explanation anytime
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 rounded-2xl bg-rose-50/80 p-3.5">
                      <Youtube className="h-5 w-5 text-rose-600 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          YouTube &amp; Facebook Video Links
                        </p>
                        <p className="text-xs text-slate-600">
                          Watch curated topic videos right inside the app
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5 rounded-2xl bg-amber-50/80 p-3.5">
                      <Headphones className="h-5 w-5 text-amber-600 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          Beginner-Friendly Learning Experience
                        </p>
                        <p className="text-xs text-slate-600">
                          Big buttons, Assamese + English guidance &amp; instant MCQ scores
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl bg-slate-900 p-4 text-white flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-300">Need help from your Coach?</p>
                      <p className="text-sm font-bold">{siteConfig.whatsappDisplay}</p>
                    </div>
                    <a
                      href={waContact}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* AdSense Slot (hidden unless enabled) */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdBanner
            enabled={adsenseConfig.enabled}
            publisherId={adsenseConfig.publisherId}
          />
        </div>

        {/* Features Grid */}
        <section className="py-14 sm:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Everything Students &amp; Your Academic Coach Need in One Place
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600">
                Built to save mentoring time and help every student improve daily.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f, idx) => (
                <motion.div
                  key={f.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  custom={idx}
                  variants={fadeUp}
                  className="group rounded-3xl border border-slate-200 bg-slate-50/50 p-6 hover:bg-white hover:shadow-lg hover:border-indigo-200 transition-all duration-300"
                >
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl ${f.color} transition-transform group-hover:scale-110`}
                  >
                    <f.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {f.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Classes & Subjects Banner */}
        <section className="py-14 bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-2 items-center">
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Classes 6 to 12 Covered
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold">
                  Separate Batches for Class 6–10 &amp; HS Science, Arts, Commerce
                </h2>
                <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
                  Students only see notes, assignments, and tests meant for their
                  exact Class and Stream—so there is zero confusion!
                </p>
                <div className="pt-2">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-slate-900 hover:bg-amber-300 transition-colors"
                  >
                    Create Student Account Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {subjectsPreview.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-xs"
                  >
                    {sub}
                  </span>
                ))}
                <span className="rounded-xl border border-amber-300/40 bg-amber-400/20 px-4 py-2 text-sm font-bold text-amber-200">
                  + More Subjects
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer siteName={siteName} />
    </div>
  );
}
