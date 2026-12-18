
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  CalendarDays,
  Zap,
  Workflow,
  CheckCircle2,
} from "lucide-react";
import { motion } from "motion/react";
import { apiFetch } from "@/lib/api/client";
import DashboardShell, {
  type DashboardView,
} from "@/components/dashboard/dashboard-shell";
import StatsCards, {
  type RequestStats,
} from "@/components/dashboard/stats-cards";
import RequestTable, {
  type RequestPagination,
} from "@/components/requests/request-table";
import CreateRequestModal from "@/components/requests/create-request-modal";
import RequestDetailsModal from "@/components/requests/request-details-modal";
import type {
  Profile,
  RequestRecord,
  RequestStatus,
} from "@/types";

interface RequestListResponse {
  requests: RequestRecord[];
  pagination: RequestPagination;
}

const initialStats: RequestStats = {
  total: 0,
  Draft: 0,
  Submitted: 0,
  Approved: 0,
  Rejected: 0,
  Cancelled: 0,
};

const PAGE_SIZE = 10;

export default function RequestDashboard({
  profile,
}: {
  profile: Profile;
}) {
  const [view, setView] = useState<DashboardView>("overview");
  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [stats, setStats] = useState<RequestStats>(initialStats);
  const [pagination, setPagination] = useState<RequestPagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<RequestStatus | "All">("All");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<RequestRecord | null>(null);

  const isCreator = profile.role === "Creator";

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadRequests() {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (status !== "All") {
        params.set("status", status);
      }

      try {
        const result = await apiFetch<RequestListResponse>(
          `/api/requests?${params.toString()}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (
          result.pagination.totalPages > 0 &&
          page > result.pagination.totalPages
        ) {
          setPage(result.pagination.totalPages);
          return;
        }

        setRequests(result.requests);
        setPagination(result.pagination);
        setListError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setListError(
          err instanceof Error
            ? err.message
            : "Unable to load requests."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadRequests();

    return () => controller.abort();
  }, [page, status, debouncedSearch, refreshVersion]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const result = await apiFetch<RequestStats>(
          "/api/requests/stats",
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setStats(result);
          setStatsError("");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setStatsError(
            err instanceof Error
              ? err.message
              : "Unable to load statistics."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setStatsLoading(false);
        }
      }
    }

    void loadStats();

    return () => controller.abort();
  }, [refreshVersion]);

  const refresh = useCallback(() => {
    setLoading(true);
    setStatsLoading(true);
    setListError("");
    setStatsError("");
    setRefreshVersion((value) => value + 1);
  }, []);

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);

    if (value.trim() !== debouncedSearch || page !== 1) {
      setLoading(true);
    }
  }

  function handleStatus(value: RequestStatus | "All") {
    if (value === status && page === 1) return;

    setStatus(value);
    setPage(1);
    setLoading(true);
  }

  function handlePage(value: number) {
    if (value < 1 || value === page) return;

    setPage(value);
    setLoading(true);
  }

  function handleView(nextView: DashboardView) {
    setView(nextView);
    setSearch("");
    setDebouncedSearch("");
    setStatus("All");
    setPage(1);
    refresh();
  }

  function openCreate() {
    if (isCreator) {
      setCreateOpen(true);
    }
  }

  function handleCreated(request: RequestRecord) {
    setCreateOpen(false);
    setSearch("");
    setDebouncedSearch("");
    setStatus("All");
    setPage(1);
    setSelectedRequest(request);
    refresh();
  }

  function handleUpdated(request: RequestRecord) {
    setSelectedRequest(request);

    setRequests((current) =>
      current.map((item) =>
        item.id === request.id ? request : item
      )
    );

    refresh();
  }

  const firstName =
    profile.full_name.trim().split(/\s+/)[0] || profile.role;

  return (
    <DashboardShell
      profile={profile}
      view={view}
      onViewChange={handleView}
      onCreateRequest={openCreate}
    >
      <div className="space-y-6">
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
              <CalendarDays size={14} />
              {new Intl.DateTimeFormat("en-IN", {
                dateStyle: "full",
              }).format(new Date())}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-[32px]">
              {view === "overview"
                ? `Welcome back, ${firstName}.`
                : "All requests"}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {view === "overview"
                ? "Here is what is happening in your request workspace."
                : "Browse, search and manage your business requests."}
            </p>
          </div>

          {isCreator && (
            <button
              type="button"
              onClick={openCreate}
              className="flex items-center gap-2 rounded-xl bg-[#635bff] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-[#5145e5] active:scale-[0.98]"
            >
              <Plus size={19} />
              New request
            </button>
          )}
        </motion.section>

        {(listError || statsError) && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4"
          >
            <div className="flex items-start gap-3 text-sm text-rose-700">
              <AlertCircle size={19} className="shrink-0" />
              <div>
                {listError && <p>{listError}</p>}
                {statsError && <p>{statsError}</p>}
              </div>
            </div>

            <button
              type="button"
              onClick={refresh}
              className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-rose-700"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {view === "overview" && (
          <>
            <StatsCards
              stats={stats}
              loading={statsLoading}
            />

            {isCreator ? (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="relative overflow-hidden rounded-2xl bg-[#141632] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8"
              >
                <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-indigo-600/35 blur-[90px]" />

                <div className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full bg-purple-600/30 blur-[80px]" />

                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
                    backgroundSize: "36px 36px",
                  }}
                />

                <div className="relative flex flex-wrap items-center justify-between gap-6">
                  <div className="max-w-xl">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1.5 text-[11px] font-semibold text-indigo-200">
                      <Sparkles size={14} />
                      INTELLIGENT ASSISTANT
                    </div>

                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      Great ideas deserve
                      <span className="text-indigo-300">
                        {" "}less paperwork.
                      </span>
                    </h2>

                    <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
                      Describe what you need in natural language.
                      Gemini AI transforms your ideas into structured
                      requests, ready for your review.
                    </p>

                    <button
                      type="button"
                      onClick={openCreate}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                    >
                      <Sparkles size={17} />
                      Create with AI
                      <ArrowRight size={16} />
                    </button>
                  </div>

                  <div className="hidden min-w-[220px] space-y-3 xl:block">
                    {[
                      {
                        icon: Zap,
                        label: "Natural language input",
                        text: "Describe your requirement",
                      },
                      {
                        icon: Sparkles,
                        label: "AI-powered extraction",
                        text: "Generate structured details",
                      },
                      {
                        icon: CheckCircle2,
                        label: "Ready for your review",
                        text: "Edit and save as draft",
                      },
                    ].map(({ icon: Icon, label, text }) => (
                      <div
                        key={label}
                        className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-sm"
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-400/15 text-indigo-300">
                          <Icon size={17} />
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-white">
                            {label}
                          </p>

                          <p className="mt-1 text-[10px] text-slate-400">
                            {text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.section>
            ) : (
              <section className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-linear-to-br from-emerald-50 via-white to-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <ShieldCheck size={25} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                        Reviewer workspace
                      </p>

                      <h2 className="mt-2 text-xl font-bold text-slate-900">
                        Make every decision count.
                      </h2>

                      <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        Review submitted requests and make
                        informed approval decisions.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setView("requests");
                      setSearch("");
                      setDebouncedSearch("");
                      setStatus("Submitted");
                      setPage(1);
                      refresh();
                    }}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    Review pending requests
                    <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        <RequestTable
          requests={requests}
          pagination={pagination}
          search={search}
          status={status}
          loading={loading}
          isCreator={isCreator}
          onSearchChange={handleSearch}
          onStatusChange={handleStatus}
          onPageChange={handlePage}
          onSelect={setSelectedRequest}
          onCreate={openCreate}
          onRefresh={refresh}
        />

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Workflow size={15} />
            RequestFlow AI · Intelligent workflows
          </div>

          <div className="flex items-center gap-2">
            <ShieldCheck size={15} className="text-emerald-500" />
            Secure role-based workspace
          </div>
        </footer>
      </div>

      {isCreator && (
        <CreateRequestModal
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {selectedRequest && (
        <RequestDetailsModal
          key={selectedRequest.id}
          open={true}
          request={selectedRequest}
          profile={profile}
          onClose={() => setSelectedRequest(null)}
          onUpdated={handleUpdated}
        />
      )}
    </DashboardShell>
  );
}
