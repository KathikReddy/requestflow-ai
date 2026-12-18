
"use client";

import {
  Search,
  SlidersHorizontal,
  FileText,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Inbox,
  Plus,
  RefreshCw,
} from "lucide-react";
import { motion } from "motion/react";
import { cn, formatDate, formatRequestId } from "@/lib/utils";
import StatusBadge from "@/components/ui/status-badge";
import {
  REQUEST_STATUSES,
  type RequestRecord,
  type RequestStatus,
} from "@/types";

export interface RequestPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface RequestTableProps {
  requests: RequestRecord[];
  pagination: RequestPagination;
  search: string;
  status: RequestStatus | "All";
  loading: boolean;
  isCreator: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: RequestStatus | "All") => void;
  onPageChange: (page: number) => void;
  onSelect: (request: RequestRecord) => void;
  onCreate: () => void;
  onRefresh: () => void;
}

export default function RequestTable({
  requests,
  pagination,
  search,
  status,
  loading,
  isCreator,
  onSearchChange,
  onStatusChange,
  onPageChange,
  onSelect,
  onCreate,
  onRefresh,
}: RequestTableProps) {
  const filters = ["All", ...REQUEST_STATUSES] as const;

  const start =
    pagination.total === 0
      ? 0
      : (pagination.page - 1) * pagination.limit + 1;

  const end = Math.min(
    pagination.page * pagination.limit,
    pagination.total
  );

  return (
    <section className="premium-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Requests
            </h2>

            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
              {pagination.total}
            </span>
          </div>

          <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
            Manage and track your request workflows.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh requests"
          title="Refresh requests"
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:text-indigo-600"
        >
          <RefreshCw
            size={15}
            className={cn(loading && "animate-spin")}
          />
          Refresh
        </button>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="relative w-full sm:max-w-[320px]">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            aria-label="Search requests"
            placeholder="Search request titles..."
            value={search}
            maxLength={150}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>

        <div className="relative flex items-center gap-2">
          <SlidersHorizontal
            size={16}
            className="shrink-0 text-slate-400"
          />

          <select
            aria-label="Filter requests by status"
            value={status}
            onChange={(event) =>
              onStatusChange(
                event.target.value as RequestStatus | "All"
              )
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 outline-none focus:border-indigo-400 sm:w-[160px]"
          >
            {filters.map((filter) => (
              <option key={filter} value={filter}>
                {filter === "All" ? "All statuses" : filter}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 px-5 sm:px-6">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={status === filter}
            onClick={() => onStatusChange(filter)}
            className={cn(
              "relative shrink-0 whitespace-nowrap px-3 py-3.5 text-xs font-semibold transition sm:text-sm",
              status === filter
                ? "text-indigo-600"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            {filter === "All" ? "All requests" : filter}

            {status === filter && (
              <motion.span
                layoutId="active-request-filter"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-t-full bg-indigo-600"
              />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="Loading requests"
          className="space-y-5 p-6"
        >
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4"
            >
              <div className="skeleton h-11 w-11 shrink-0" />

              <div className="flex-1 space-y-2">
                <div className="skeleton h-3.5 w-2/3" />
                <div className="skeleton h-3 w-1/3" />
              </div>

              <div className="skeleton hidden h-6 w-24 sm:block" />
              <div className="skeleton h-4 w-16" />
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="flex min-h-[310px] flex-col items-center justify-center px-6 py-12 text-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-indigo-100 bg-linear-to-br from-indigo-50 to-purple-50 text-indigo-500">
            <Inbox size={34} strokeWidth={1.5} />
          </div>

          <h3 className="text-lg font-bold text-slate-800">
            No requests found
          </h3>

          <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
            {search || status !== "All"
              ? "Try changing your search or status filter."
              : isCreator
                ? "Create your first request to get your workflow started."
                : "Requests will appear here when creators submit them."}
          </p>

          {search || status !== "All" ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onStatusChange("All");
              }}
              className="mt-5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear filters
            </button>
          ) : isCreator ? (
            <button
              type="button"
              onClick={onCreate}
              className="mt-5 flex items-center gap-2 rounded-xl bg-[#635bff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5145e5]"
            >
              <Plus size={16} />
              Create request
            </button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="border-b border-slate-100 bg-slate-50/80">
              <tr>
                <th scope="col" className="px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Request details
                </th>

                <th scope="col" className="px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Status
                </th>

                <th scope="col" className="px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Created
                </th>

                <th scope="col" className="px-4 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Updated
                </th>

                <th scope="col" className="px-6 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {requests.map((request, index) => (
                <motion.tr
                  key={request.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{
                    duration: 0.25,
                    delay: Math.min(index * 0.035, 0.3),
                  }}
                  className="group transition-colors hover:bg-indigo-50/30"
                >
                  <td className="max-w-[380px] px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-500 transition group-hover:bg-indigo-100">
                        <FileText size={19} strokeWidth={1.7} />
                      </div>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onSelect(request)}
                          className="block max-w-full truncate text-left text-sm font-semibold text-slate-800 transition hover:text-indigo-600"
                          title={request.title}
                        >
                          {request.title}
                        </button>

                        <p className="mt-1 font-mono text-[10px] tracking-wide text-slate-400">
                          {formatRequestId(request.id)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge status={request.status} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                    {formatDate(request.created_at)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500">
                    {formatDate(request.updated_at)}
                  </td>

                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => onSelect(request)}
                      aria-label={`View ${request.title}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      View
                      <ArrowUpRight size={13} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:px-6">
        <p className="text-xs text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-700">
            {start}–{end}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700">
            {pagination.total}
          </span>{" "}
          requests
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous page"
            disabled={loading || pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
            className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft size={15} />
            Previous
          </button>

          <span className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-50 px-2 text-xs font-bold text-indigo-600">
            {pagination.page}
          </span>

          <button
            type="button"
            aria-label="Next page"
            disabled={
              loading ||
              pagination.page >= pagination.totalPages
            }
            onClick={() => onPageChange(pagination.page + 1)}
            className="flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Next
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}
