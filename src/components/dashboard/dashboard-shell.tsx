
"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Files,
  PlusCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  LoaderCircle,
  UserRound,
  ArrowUpRight,
} from "lucide-react";
import { toast } from "sonner";
import { cn, getInitials } from "@/lib/utils";
import { apiFetch } from "@/lib/api/client";
import type { Profile } from "@/types";

export type DashboardView = "overview" | "requests";

interface DashboardShellProps {
  profile: Profile;
  children: ReactNode;
  view: DashboardView;
  onViewChange: (view: DashboardView) => void;
  onCreateRequest: () => void;
}

export default function DashboardShell({
  profile,
  children,
  view,
  onViewChange,
  onCreateRequest,
}: DashboardShellProps) {
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isCreator = profile.role === "Creator";

  const navigation = [
    {
      id: "overview" as const,
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "requests" as const,
      label: "All requests",
      icon: Files,
    },
  ];

  function navigate(nextView: DashboardView) {
    onViewChange(nextView);
    setMobileOpen(false);
  }

  function createRequest() {
    setMobileOpen(false);
    onCreateRequest();
  }

  async function logout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await apiFetch("/api/auth/logout", {
        method: "POST",
      });

      toast.success("Signed out successfully.");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to sign out."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb]">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col overflow-hidden bg-[#101329] text-white transition-all duration-300",
          collapsed ? "lg:w-[84px]" : "lg:w-[260px]",
          mobileOpen
            ? "w-[260px] translate-x-0"
            : "w-[260px] -translate-x-full lg:translate-x-0"
        )}
      >
        <div className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-indigo-600/15 blur-[90px]" />

        <div className="relative flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
          <div className="flex items-center gap-3">
            <Image
              src="/icon.svg"
              width={40}
              height={40}
              alt="RequestFlow AI"
              className="shrink-0"
            />

            <div
              className={cn(
                "whitespace-nowrap",
                collapsed && "lg:hidden"
              )}
            >
              <p className="text-lg font-bold tracking-tight">
                RequestFlow
                <span className="text-indigo-400"> AI</span>
              </p>

              <p className="text-[9px] tracking-[0.17em] text-slate-400">
                INTELLIGENT WORKSPACE
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="relative flex-1 overflow-y-auto px-3 py-6">
          <div
            className={cn(
              "mb-7 rounded-xl border border-white/[0.08] bg-white/[0.04] p-3",
              collapsed && "lg:hidden"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Sparkles size={17} />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-200">
                  RequestFlow Workspace
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Business operations
                </p>
              </div>
            </div>
          </div>

          <p
            className={cn(
              "mb-3 px-3 text-[10px] font-semibold tracking-[0.15em] text-slate-500",
              collapsed && "lg:hidden"
            )}
          >
            WORKSPACE
          </p>

          <nav aria-label="Main navigation" className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => navigate(item.id)}
                  className={cn(
                    "relative flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition",
                    active
                      ? "bg-indigo-500/15 text-indigo-200"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-white",
                    collapsed && "lg:justify-center"
                  )}
                >
                  {active && (
                    <span className="absolute left-0 h-6 w-[3px] rounded-r-full bg-indigo-400" />
                  )}

                  <Icon size={19} strokeWidth={1.8} />

                  <span className={cn(collapsed && "lg:hidden")}>
                    {item.label}
                  </span>
                </button>
              );
            })}

            {isCreator && (
              <button
                type="button"
                title="Create request"
                aria-label="Create request"
                onClick={createRequest}
                className={cn(
                  "flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-slate-400 transition hover:bg-white/[0.05] hover:text-white",
                  collapsed && "lg:justify-center"
                )}
              >
                <PlusCircle size={19} strokeWidth={1.8} />

                <span className={cn(collapsed && "lg:hidden")}>
                  Create request
                </span>
              </button>
            )}
          </nav>

          <div
            className={cn(
              "mt-8 border-t border-white/[0.07] pt-6",
              collapsed && "lg:hidden"
            )}
          >
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.15em] text-slate-500">
              ACCESS CONTROL
            </p>

            <div className="flex items-center gap-3 rounded-xl px-3 py-3">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  isCreator
                    ? "bg-indigo-500/15 text-indigo-300"
                    : "bg-emerald-500/15 text-emerald-300"
                )}
              >
                {isCreator ? (
                  <UserRound size={17} />
                ) : (
                  <ShieldCheck size={17} />
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-200">
                  {profile.role} access
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Role-based permissions
                </p>
              </div>
            </div>
          </div>
        </div>

        {isCreator && (
          <div
            className={cn(
              "relative mx-3 mb-4 overflow-hidden rounded-xl border border-indigo-400/15 bg-linear-to-br from-indigo-500/15 to-purple-500/5 p-4",
              collapsed && "lg:hidden"
            )}
          >
            <Sparkles size={20} className="mb-3 text-indigo-300" />

            <p className="text-sm font-semibold text-white">
              Work smarter with AI
            </p>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Turn natural language into structured requests.
            </p>

            <button
              type="button"
              onClick={createRequest}
              className="mt-4 flex w-full items-center justify-between rounded-lg bg-indigo-500/20 px-3 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30"
            >
              Create with AI
              <ArrowUpRight size={14} />
            </button>
          </div>
        )}

        <div className="relative shrink-0 border-t border-white/[0.07] p-3">
          <div
            className={cn(
              "flex items-center gap-3 rounded-xl p-2",
              collapsed && "lg:justify-center"
            )}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
              {getInitials(profile.full_name)}
            </div>

            <div
              className={cn(
                "min-w-0 flex-1",
                collapsed && "lg:hidden"
              )}
            >
              <p className="truncate text-sm font-semibold">
                {profile.full_name}
              </p>

              <p className="mt-0.5 text-xs text-slate-500">
                {profile.role}
              </p>
            </div>

            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              disabled={loggingOut}
              onClick={logout}
              className={cn(
                "rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white",
                collapsed && "lg:hidden"
              )}
            >
              {loggingOut ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
            </button>
          </div>

          {collapsed && (
            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              disabled={loggingOut}
              onClick={logout}
              className="mx-auto mt-2 hidden rounded-lg p-3 text-slate-400 hover:bg-white/10 hover:text-white lg:flex"
            >
              {loggingOut ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <LogOut size={18} />
              )}
            </button>
          )}
        </div>
      </aside>

      <div
        className={cn(
          "min-h-screen transition-all duration-300",
          collapsed ? "lg:pl-[84px]" : "lg:pl-[260px]"
        )}
      >
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <button
              type="button"
              aria-label={
                collapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              onClick={() => setCollapsed(!collapsed)}
              className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:block"
            >
              {collapsed ? (
                <PanelLeftOpen size={20} />
              ) : (
                <PanelLeftClose size={20} />
              )}
            </button>

            <div className="hidden h-6 w-px bg-slate-200 sm:block" />

            <div className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-400 sm:inline">
                Workspace
              </span>

              <ChevronRight
                size={14}
                className="hidden text-slate-300 sm:block"
              />

              <span className="font-semibold text-slate-800">
                {view === "overview" ? "Overview" : "All requests"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div
              className={cn(
                "hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold sm:flex",
                isCreator
                  ? "bg-indigo-50 text-indigo-700"
                  : "bg-emerald-50 text-emerald-700"
              )}
            >
              <ShieldCheck size={14} />
              {profile.role}
            </div>

            <div className="hidden h-7 w-px bg-slate-200 sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-xs font-bold text-indigo-700">
                {getInitials(profile.full_name)}
              </div>

              <div className="hidden xl:block">
                <p className="text-xs font-semibold text-slate-800">
                  {profile.full_name}
                </p>

                <p className="mt-0.5 text-[10px] text-slate-400">
                  {profile.role} account
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1800px] p-4 sm:p-6 xl:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
