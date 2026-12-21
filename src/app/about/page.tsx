import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/lib/site-config";
import { BookOpenCheck, HeartHandshake, Users, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              About Us
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
              About {siteConfig.name}
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {siteConfig.name} is a dedicated digital classroom built to connect
              your Academic Coach directly with students from Class 6 to Class 12
              (including Science, Arts, and Commerce streams). Our mission is to
              make daily study effortless—especially for students who benefit from
              step-by-step guidance and clear explanations at home.
            </p>
            <p className="mt-3 text-sm font-medium text-indigo-800 bg-indigo-50 rounded-2xl p-4">
              আমাৰ লক্ষ্য হ&apos;ল ৬ষ্ঠ শ্ৰেণীৰ পৰা দ্বাদশ শ্ৰেণীলৈ প্ৰতিজন ছাত্ৰ-ছাত্ৰীক ঘৰতে বহি
              সহজকৈ দৈনিক নোটছ, হোমৱৰ্ক আৰু অনলাইন টেষ্টৰ সুবিধা প্ৰদান কৰা।
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <BookOpenCheck className="h-8 w-8 text-indigo-600 mb-3" />
              <h2 className="text-lg font-bold text-slate-900">Multi-Format Notes</h2>
              <p className="mt-2 text-sm text-slate-600">
                Text, PDF, Board Photos, Voice/Audio explanations, Video uploads,
                and curated YouTube/Facebook links.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <Users className="h-8 w-8 text-amber-600 mb-3" />
              <h2 className="text-lg font-bold text-slate-900">Personal Guidance</h2>
              <p className="mt-2 text-sm text-slate-600">
                Your Academic Coach personally tracks homework submissions, checks
                written &amp; PDF answers, and supports students on WhatsApp.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <HeartHandshake className="h-8 w-8 text-emerald-600 mb-3" />
              <h2 className="text-lg font-bold text-slate-900">Every-Learner Friendly</h2>
              <p className="mt-2 text-sm text-slate-600">
                Clean mobile design, Assamese &amp; English clarity, and instant
                encouraging feedback on practice MCQs.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
