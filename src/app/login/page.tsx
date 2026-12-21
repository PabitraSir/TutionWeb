"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  GraduationCap,
  ShieldCheck,
  Phone,
  Lock,
  User,
  LogIn,
  AlertCircle,
  MessageCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DotsLoader } from "@/components/ui/Loaders";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/constants";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlRole = searchParams.get("role") === "admin" ? "admin" : "student";

  const [selectedRole, setSelectedRole] = useState<"student" | "admin" | null>(
    null
  );
  const role = selectedRole ?? urlRole;
  const setRole = (next: "student" | "admin") => setSelectedRole(next);

  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/student-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        setLoading(false);
        return;
      }
      router.push("/student");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUser, password: adminPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid Teacher credentials.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const waHelp = buildWhatsAppUrl(
    siteConfig.whatsappNumberRaw,
    "Hello Academic Coach, I forgot my login PIN for the tuition website. Please help me."
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/70"
    >
      {/* Role Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5 mb-6">
        <button
          type="button"
          onClick={() => {
            setRole("student");
            setError("");
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all ${
            role === "student"
              ? "bg-white text-indigo-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          Student Login
        </button>
        <button
          type="button"
          onClick={() => {
            setRole("admin");
            setError("");
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-all ${
            role === "admin"
              ? "bg-white text-amber-700 shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          Academic Coach
        </button>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {role === "student" ? (
        <form onSubmit={handleStudentLogin} className="space-y-4">
          <div className="text-center mb-2">
            <h1 className="text-xl font-extrabold text-slate-900">
              Welcome Back, Student!
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter your registered Mobile Number and easy 4-digit PIN
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Mobile Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              4-Digit PIN
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="password"
                inputMode="numeric"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN (e.g. 1234)"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-700 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <span>Signing In</span>
                <DotsLoader light />
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                <span>Enter Classroom</span>
              </>
            )}
          </button>

          <div className="pt-2 space-y-2 text-center text-xs text-slate-600">
            <p>
              New Student?{" "}
              <Link href="/register" className="font-bold text-indigo-600 hover:underline">
                Register Here First
              </Link>
            </p>
            <a
              href={waHelp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Forgot PIN? Ask Academic Coach on WhatsApp
            </a>
          </div>
        </form>
      ) : (
        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div className="text-center mb-2">
            <h1 className="text-xl font-extrabold text-slate-900">
              Academic Coach Control Panel
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Manage Notes, Homework, Online Tests &amp; Students
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Admin Username
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                required
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                placeholder="Enter coach username"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium focus:border-amber-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Enter Coach password"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium focus:border-amber-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 text-sm font-extrabold text-white shadow-md shadow-amber-500/25 hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-60"
          >
            {loading ? (
              <>
                <span>Verifying Coach Access</span>
                <DotsLoader light />
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Login to Admin Dashboard</span>
              </>
            )}
          </button>
        </form>
      )}
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 space-y-4 shadow-sm">
              <div className="h-10 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="h-12 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="h-12 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="h-12 rounded-2xl bg-indigo-100 animate-pulse" />
            </div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
