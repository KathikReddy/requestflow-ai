
"use client";

import {
  Layers3,
  FileText,
  Clock3,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";
import { motion } from "motion/react";
import type { RequestStatus } from "@/types";
import { cn } from "@/lib/utils";

export type RequestStats = Record<RequestStatus, number> & {
  total: number;
};

const cards = [
  {
    key: "total",
    label: "Total requests",
    icon: Layers3,
    style: "bg-indigo-50 text-indigo-600",
    description: "All visible requests",
  },
  {
    key: "Draft",
    label: "Drafts",
    icon: FileText,
    style: "bg-slate-100 text-slate-600",
    description: "Not yet submitted",
  },
  {
    key: "Submitted",
    label: "Pending review",
    icon: Clock3,
    style: "bg-blue-50 text-blue-600",
    description: "Awaiting a decision",
  },
  {
    key: "Approved",
    label: "Approved",
    icon: CheckCircle2,
    style: "bg-emerald-50 text-emerald-600",
    description: "Successfully approved",
  },
  {
    key: "Rejected",
    label: "Rejected",
    icon: XCircle,
    style: "bg-rose-50 text-rose-600",
    description: "Not approved",
  },
  {
    key: "Cancelled",
    label: "Cancelled",
    icon: Ban,
    style: "bg-amber-50 text-amber-600",
    description: "Withdrawn requests",
  },
] as const;

export default function StatsCards({
  stats,
  loading = false,
}: {
  stats: RequestStats;
  loading?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((card, index) => {
        const Icon = card.icon;

        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: index * 0.055,
            }}
            className="premium-card min-w-0 p-4"
          >
            <div
              className={cn(
                "mb-4 flex h-10 w-10 items-center justify-center rounded-xl",
                card.style
              )}
            >
              <Icon size={20} strokeWidth={1.8} />
            </div>

            <p className="text-xs font-medium text-slate-500">
              {card.label}
            </p>

            {loading ? (
              <div className="skeleton my-2 h-9 w-16" />
            ) : (
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {stats[card.key]}
              </p>
            )}

            <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
              {card.description}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}
