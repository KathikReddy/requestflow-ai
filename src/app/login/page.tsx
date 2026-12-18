
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import {
  Sparkles,
  ShieldCheck,
  Workflow,
  CheckCircle2,
  ArrowUpRight,
  FileText,
  Clock3,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default async function LoginPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      <section className="relative m-3 hidden min-h-[calc(100vh-24px)] flex-col overflow-hidden rounded-[28px] bg-[#101329] p-10 text-white lg:flex xl:p-14">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-indigo-600/25 blur-[110px]" />

        <div className="pointer-events-none absolute -bottom-32 -right-20 h-[450px] w-[450px] rounded-full bg-purple-600/25 blur-[120px]" />

        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <Image
            src="/icon.svg"
            width={44}
            height={44}
            alt="RequestFlow AI logo"
          />

          <div>
            <p className="text-xl font-bold tracking-tight">
              RequestFlow<span className="text-indigo-400"> AI</span>
            </p>

            <p className="text-[10px] font-medium tracking-[0.18em] text-slate-400">
              INTELLIGENT WORKSPACE
            </p>
          </div>
        </div>

        <div className="relative z-10 my-auto py-12">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-4 py-2 text-xs font-medium text-indigo-200">
            <Sparkles size={14} />
            AI-powered request management
          </div>

          <h2 className="max-w-xl text-5xl font-semibold leading-[1.12] tracking-[-0.045em] xl:text-6xl">
            Less paperwork.
            <br />
            <span className="bg-linear-to-r from-indigo-300 via-violet-300 to-purple-300 bg-clip-text text-transparent">
              More progress.
            </span>
          </h2>

          <p className="mt-5 max-w-md text-sm leading-7 text-slate-400 xl:text-base">
            Transform everyday business requests into structured,
            actionable workflows. Create smarter, approve faster,
            and stay in control.
          </p>

          <div className="mt-9 max-w-lg rounded-2xl border border-white/10 bg-white/[0.055] p-5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                  <FileText size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Equipment procurement
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Sample request · Engineering
                  </p>
                </div>
              </div>

              <ArrowUpRight size={17} className="text-slate-500" />
            </div>

            <div className="my-5 h-px bg-white/10" />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 size={17} className="text-emerald-400" />
                Draft
              </div>

              <div className="h-px flex-1 bg-emerald-500/40" />

              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 size={17} className="text-emerald-400" />
                Submitted
              </div>

              <div className="h-px flex-1 bg-emerald-500/40" />

              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 size={17} />
                Approved
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-lg bg-black/15 px-3 py-3">
              <div className="flex items-center gap-2 text-xs text-indigo-200">
                <Sparkles size={14} />
                AI-assisted extraction
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock3 size={12} />
                Workflow tracked
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { icon: Sparkles, label: "AI extraction" },
              { icon: Workflow, label: "Smart workflows" },
              { icon: ShieldCheck, label: "Secure access" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon size={16} className="shrink-0 text-indigo-300" />
                <span className="text-xs text-slate-400">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-500">
          <span>© 2026 RequestFlow AI</span>
          <span>Built for better workflows.</span>
        </div>
      </section>

      <section className="relative flex min-h-screen flex-col items-center justify-center px-6 py-12 sm:px-12">
        <div className="mb-10 flex items-center gap-3 lg:hidden">
          <Image
            src="/icon.svg"
            width={42}
            height={42}
            alt="RequestFlow AI logo"
          />

          <span className="text-xl font-bold tracking-tight text-slate-900">
            RequestFlow AI
          </span>
        </div>

        <LoginForm />

        <div className="mt-10 flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={14} />
          Protected by secure authentication
        </div>
      </section>
    </main>
  );
}
