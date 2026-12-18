
"use client";

import { useEffect, useState } from "react";
import {
  FileText,
  CalendarDays,
  Clock3,
  CheckCircle2,
  CircleDashed,
  Send,
  XCircle,
  Ban,
  History,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  ArrowRight,
  Fingerprint,
  RefreshCw,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import Modal from "@/components/ui/modal";
import StatusBadge from "@/components/ui/status-badge";
import { apiFetch } from "@/lib/api/client";
import {
  cn,
  formatDateTime,
  formatRequestId,
} from "@/lib/utils";
import { getAllowedTransitions } from "@/lib/workflow/transitions";
import type {
  Profile,
  RequestRecord,
  RequestHistory,
  RequestStatus,
} from "@/types";

interface RequestDetailsModalProps {
  open: boolean;
  request: RequestRecord | null;
  profile: Profile;
  onClose: () => void;
  onUpdated: (request: RequestRecord) => void;
}

const actionConfig = {
  Draft: {
    label: "Draft",
    icon: FileText,
    style: "bg-slate-600 text-white",
    message: "",
  },
  Submitted: {
    label: "Submit for review",
    icon: Send,
    style: "bg-indigo-600 text-white hover:bg-indigo-700",
    message:
      "This request will be sent to reviewers for approval.",
  },
  Approved: {
    label: "Approve request",
    icon: CheckCircle2,
    style: "bg-emerald-600 text-white hover:bg-emerald-700",
    message:
      "This request will be approved. This decision is final.",
  },
  Rejected: {
    label: "Reject request",
    icon: XCircle,
    style: "bg-rose-600 text-white hover:bg-rose-700",
    message:
      "This request will be rejected. This decision is final.",
  },
  Cancelled: {
    label: "Cancel request",
    icon: Ban,
    style: "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100",
    message:
      "This request will be withdrawn and cannot be submitted again.",
  },
};

function WorkflowProgress({
  status,
  history,
}: {
  status: RequestStatus;
  history: RequestHistory[];
}) {
  const wasSubmitted =
    status === "Submitted" ||
    status === "Approved" ||
    status === "Rejected" ||
    history.some((item) => item.to_status === "Submitted");

  const terminal =
    status === "Approved" ||
    status === "Rejected" ||
    status === "Cancelled";

  const steps = [
    {
      label: "Draft",
      completed: true,
      active: status === "Draft",
      icon: FileText,
    },
    {
      label: "Submitted",
      completed: wasSubmitted,
      active: status === "Submitted",
      icon: Send,
    },
    {
      label: terminal ? status : "Decision",
      completed: terminal,
      active: terminal,
      icon:
        status === "Rejected"
          ? XCircle
          : status === "Cancelled"
            ? Ban
            : CheckCircle2,
    },
  ];

  return (
    <div className="rounded-2xl border border-indigo-100 bg-linear-to-br from-indigo-50/70 to-white p-5">
      <div className="mb-6 flex items-center gap-2">
        <CircleDashed size={18} className="text-indigo-600" />

        <h3 className="text-sm font-bold text-slate-800">
          Workflow progress
        </h3>
      </div>

      <div className="flex items-start justify-between">
        {steps.map((step, index) => {
          const Icon = step.icon;

          const color =
            index === 2 && status === "Rejected"
              ? "bg-rose-100 text-rose-600 ring-rose-200"
              : index === 2 && status === "Cancelled"
                ? "bg-amber-100 text-amber-600 ring-amber-200"
                : step.active
                  ? "bg-indigo-600 text-white ring-indigo-200"
                  : step.completed
                    ? "bg-emerald-100 text-emerald-600 ring-emerald-200"
                    : "bg-slate-100 text-slate-400 ring-slate-200";

          return (
            <div
              key={index}
              className="flex flex-1 items-start last:flex-none"
            >
              <div className="flex w-20 shrink-0 flex-col items-center text-center">
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full ring-4",
                    color
                  )}
                >
                  <Icon size={19} />
                </div>

                <p className="mt-3 text-xs font-semibold text-slate-700">
                  {step.label}
                </p>

                <p className="mt-1 text-[10px] text-slate-400">
                  {step.active
                    ? "Current"
                    : step.completed
                      ? "Completed"
                      : "Pending"}
                </p>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "mt-[21px] h-[2px] flex-1 rounded-full",
                    steps[index + 1].completed
                      ? "bg-emerald-300"
                      : "bg-slate-200"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RequestDetailsModal({
  open,
  request,
  profile,
  onClose,
  onUpdated,
}: RequestDetailsModalProps) {
  const [history, setHistory] = useState<RequestHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [historyVersion, setHistoryVersion] = useState(0);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] =
    useState<RequestStatus | null>(null);

  const requestId = request?.id;
  const requestStatus = request?.status;

  useEffect(() => {
    if (!open || !requestId) return;

    let active = true;

    async function loadHistory() {
      try {
        const result = await apiFetch<RequestHistory[]>(
          `/api/requests/${requestId}/history`
        );

        if (active) {
          setHistory(result);
          setHistoryError("");
        }
      } catch (err) {
        if (active) {
          setHistoryError(
            err instanceof Error
              ? err.message
              : "Unable to load request history."
          );
        }
      } finally {
        if (active) {
          setLoadingHistory(false);
        }
      }
    }

    void loadHistory();

    return () => {
      active = false;
    };
  }, [open, requestId, requestStatus, historyVersion]);

  if (!request) return null;

  const allowedTransitions = getAllowedTransitions(
    request.status,
    profile.role,
    request.created_by === profile.id
  );

  function close() {
    if (updating) return;

    setConfirmation(null);
    setError("");
    onClose();
  }

  function refreshHistory() {
    setLoadingHistory(true);
    setHistoryError("");
    setHistoryVersion((value) => value + 1);
  }

  async function updateStatus() {
    if (!request || !confirmation || updating) return;

    setUpdating(true);
    setError("");

    try {
      const updated = await apiFetch<RequestRecord>(
        `/api/requests/${request.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: confirmation,
          }),
        }
      );

      toast.success(`Request ${updated.status.toLowerCase()} successfully.`);

      setConfirmation(null);
      setLoadingHistory(true);
      onUpdated(updated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update the request."
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      busy={updating}
      title="Request details"
      description={formatRequestId(request.id)}
      className="max-w-[760px]"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={updating}
            onClick={close}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {allowedTransitions.map((status) => {
              const config = actionConfig[status];
              const Icon = config.icon;

              return (
                <button
                  key={status}
                  type="button"
                  disabled={updating}
                  onClick={() => {
                    setConfirmation(status);
                    setError("");
                  }}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                    config.style
                  )}
                >
                  <Icon size={16} />
                  {config.label}
                </button>
              );
            })}
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <FileText size={27} strokeWidth={1.7} />
          </div>

          <div className="min-w-0 flex-1">
            <StatusBadge status={request.status} />

            <h2 className="mt-3 wrap-break-word text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {request.title}
            </h2>

            <p className="mt-2 font-mono text-[11px] text-slate-400">
              {formatRequestId(request.id)}
            </p>
          </div>
        </div>

        <WorkflowProgress
          status={request.status}
          history={history}
        />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {confirmation && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-amber-200 bg-amber-50 p-5"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={21}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Confirm status change
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {actionConfig[confirmation].message}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <StatusBadge status={request.status} />
                  <ArrowRight size={16} className="text-slate-400" />
                  <StatusBadge status={confirmation} />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={updating}
                onClick={() => setConfirmation(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Go back
              </button>

              <button
                type="button"
                disabled={updating}
                onClick={updateStatus}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition",
                  actionConfig[confirmation].style
                )}
              >
                {updating && (
                  <LoaderCircle size={15} className="animate-spin" />
                )}

                {updating ? "Updating..." : "Confirm action"}
              </button>
            </div>
          </motion.div>
        )}

        <section>
          <h3 className="mb-3 text-sm font-bold text-slate-800">
            Description
          </h3>

          <div className="whitespace-pre-wrap wrap-break-word rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-7 text-slate-600">
            {request.description}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <CalendarDays size={16} />
              Created on
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-800">
              {formatDateTime(request.created_at)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Clock3 size={16} />
              Last updated
            </div>

            <p className="mt-2 text-sm font-semibold text-slate-800">
              {formatDateTime(request.updated_at)}
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-slate-200 p-5">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History size={19} className="text-indigo-500" />

              <h3 className="text-sm font-bold text-slate-800">
                Activity timeline
              </h3>
            </div>

            <button
              type="button"
              aria-label="Refresh activity"
              disabled={loadingHistory || updating}
              onClick={refreshHistory}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
            >
              <RefreshCw
                size={16}
                className={cn(loadingHistory && "animate-spin")}
              />
            </button>
          </div>

          {loadingHistory ? (
            <div className="space-y-4" role="status">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <div className="skeleton h-9 w-9 shrink-0" />

                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-2/3" />
                    <div className="skeleton h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : historyError ? (
            <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {historyError}

              <button
                type="button"
                onClick={refreshHistory}
                className="ml-2 font-semibold underline"
              >
                Retry
              </button>
            </div>
          ) : history.length === 0 ? (
            <p className="py-5 text-center text-sm text-slate-400">
              No activity recorded yet.
            </p>
          ) : (
            <div className="space-y-0">
              {history.map((item, index) => {
                const Icon = actionConfig[item.to_status].icon;

                return (
                  <div
                    key={item.id}
                    className="relative flex gap-4 pb-6 last:pb-0"
                  >
                    {index < history.length - 1 && (
                      <div className="absolute bottom-0 left-[17px] top-9 w-px bg-indigo-100" />
                    )}

                    <div className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.from_status
                          ? `Request ${item.to_status.toLowerCase()}`
                          : "Request created"}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {item.from_status && (
                          <>
                            <StatusBadge status={item.from_status} />
                            <ArrowRight size={13} className="text-slate-400" />
                          </>
                        )}

                        <StatusBadge status={item.to_status} />
                      </div>

                      <p className="mt-2 text-xs text-slate-500">
                        {formatDateTime(item.created_at)}
                      </p>

                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400">
                        <Fingerprint size={12} />

                        {item.actor_id === profile.id
                          ? "You"
                          : `User ${item.actor_id.slice(0, 8)}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-emerald-600"
          />

          <p className="text-xs leading-relaxed text-slate-500">
            Workflow actions are validated by the server.
            Every status change is recorded in the audit
            history for accountability and traceability.
          </p>
        </div>
      </div>
    </Modal>
  );
}
