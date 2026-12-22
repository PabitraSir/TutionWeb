import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { siteConfig } from "@/lib/site-config";
import { Shield } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-2.5 text-indigo-700">
            <Shield className="h-6 w-6" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Privacy Policy
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Last updated: {new Date().toLocaleDateString("en-IN")}
          </p>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              1. Information We Collect
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              When a student registers on {siteConfig.name}, we collect only the
              essential academic details needed for tuition management: Student
              Name, Class (6–12), Stream (for Class 11–12), Mobile Number, and an
              optional cropped profile photograph. We also store submitted
              homework, test answers, and notification preferences.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              2. How We Use Student Information
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your information is strictly used by your Tuition Teacher (Admin)
              to share class-specific Notes, track Homework submissions, evaluate
              Online Tests, send mobile alerts for new uploads, and communicate
              important updates via WhatsApp ({siteConfig.whatsappDisplay}). We
              never sell or rent student data to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              3. Cookies &amp; Future Advertising
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We use secure HTTP-only authentication cookies to keep students and
              teachers logged in safely. In the future, this platform may display
              non-intrusive educational advertisements via Google AdSense, which
              may use standard advertising cookies subject to Google&apos;s Privacy
              Policy.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">
              4. Data Removal &amp; Contact
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Parents or students may request profile updates or account removal
              at any time by contacting the Academic Coach on WhatsApp at{" "}
              <strong>{siteConfig.whatsappDisplay}</strong>.
            </p>
          </section>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Platform compliance &amp; security notice</span>
            <Link
              href="/developer"
              className="hover:text-indigo-600 transition-colors"
            >
              Developer Info
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
