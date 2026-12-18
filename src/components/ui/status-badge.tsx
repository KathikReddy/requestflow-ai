
import {
  CircleDashed,
  Clock3,
  CheckCircle2,
  XCircle,
  Ban,
} from "lucide-react";
import type { RequestStatus } from "@/types";
import { cn } from "@/lib/utils";

const statusConfig = {
  Draft: {
    icon: CircleDashed,
    style: "bg-slate-100 text-slate-600 ring-slate-200",
  },
  Submitted: {
    icon: Clock3,
    style: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  Approved: {
    icon: CheckCircle2,
    style: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  Rejected: {
    icon: XCircle,
    style: "bg-rose-50 text-rose-700 ring-rose-200",
  },
  Cancelled: {
    icon: Ban,
    style: "bg-amber-50 text-amber-700 ring-amber-200",
  },
};

export default function StatusBadge({
  status,
}: {
  status: RequestStatus;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        config.style
      )}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}
