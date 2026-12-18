
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  LoaderCircle,
  ShieldCheck,
  UserRound,
  AlertCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api/client";
import type { Profile } from "@/types";

const demoAccounts = {
  Creator: {
    email: "creator@requestflow.example",
    password: "Creator@2026Demo",
  },
  Reviewer: {
    email: "reviewer@requestflow.example",
    password: "Reviewer@2026Demo",
  },
};

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  async function login(loginEmail: string, loginPassword: string) {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const data = await apiFetch<{
        user: { id: string; email: string };
        profile: Profile;
      }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });

      toast.success(`Welcome, ${data.profile.full_name}!`);
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to sign in."
      );
    } finally {
      setLoading(false);
      setActiveDemo(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await login(email, password);
  }

  async function handleDemo(role: keyof typeof demoAccounts) {
    const account = demoAccounts[role];

    setActiveDemo(role);
    setEmail(account.email);
    setPassword(account.password);

    await login(account.email, account.password);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="w-full max-w-[420px]"
    >
      <div className="mb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">
          <span className="h-2 w-2 rounded-full bg-indigo-500" />
          Your intelligent workspace
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-[36px]">
          Welcome back.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Sign in to manage requests, streamline approvals,
          and make work flow effortlessly.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Email address
          </label>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
              className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <LockKeyhole className="absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
              minLength={8}
              className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#635bff] text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-[#5145e5] active:scale-[0.99]"
        >
          {loading && !activeDemo ? (
            <LoaderCircle className="h-5 w-5 animate-spin" />
          ) : (
            <>
              Sign in to workspace
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      <div className="my-7 flex items-center gap-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium text-slate-400">
          EXPLORE THE DEMO
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleDemo("Creator")}
          className="group rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
        >
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            {activeDemo === "Creator" ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <UserRound size={18} />
            )}
          </div>

          <p className="text-sm font-semibold text-slate-800">
            Creator
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Create and submit
          </p>
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleDemo("Reviewer")}
          className="group rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40"
        >
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            {activeDemo === "Reviewer" ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <ShieldCheck size={18} />
            )}
          </div>

          <p className="text-sm font-semibold text-slate-800">
            Reviewer
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Review and approve
          </p>
        </button>
      </div>

      <p className="mt-6 text-center text-xs leading-relaxed text-slate-400">
        Demo accounts use shared sample data.
        Please do not enter confidential information.
      </p>
    </motion.div>
  );
}
