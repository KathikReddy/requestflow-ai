
import type { RequestStatus, UserRole } from "@/types";

interface TransitionRule {
  from: RequestStatus;
  to: RequestStatus;
  role: UserRole;
  requiresOwnership: boolean;
}

export const TRANSITION_RULES: readonly TransitionRule[] = [
  {
    from: "Draft",
    to: "Submitted",
    role: "Creator",
    requiresOwnership: true,
  },
  {
    from: "Draft",
    to: "Cancelled",
    role: "Creator",
    requiresOwnership: true,
  },
  {
    from: "Submitted",
    to: "Cancelled",
    role: "Creator",
    requiresOwnership: true,
  },
  {
    from: "Submitted",
    to: "Approved",
    role: "Reviewer",
    requiresOwnership: false,
  },
  {
    from: "Submitted",
    to: "Rejected",
    role: "Reviewer",
    requiresOwnership: false,
  },
];

export type TransitionResult =
  | { allowed: true }
  | {
      allowed: false;
      code: "FORBIDDEN" | "INVALID_TRANSITION";
      message: string;
      status: 403 | 409;
    };

export function validateTransition(
  currentStatus: RequestStatus,
  targetStatus: RequestStatus,
  role: UserRole,
  isOwner: boolean
): TransitionResult {
  const rule = TRANSITION_RULES.find(
    (item) =>
      item.from === currentStatus &&
      item.to === targetStatus
  );

  if (!rule) {
    return {
      allowed: false,
      code: "INVALID_TRANSITION",
      message: `Cannot transition from ${currentStatus} to ${targetStatus}.`,
      status: 409,
    };
  }

  if (rule.role !== role) {
    return {
      allowed: false,
      code: "FORBIDDEN",
      message: `Only users with the ${rule.role} role can perform this action.`,
      status: 403,
    };
  }

  if (rule.requiresOwnership && !isOwner) {
    return {
      allowed: false,
      code: "FORBIDDEN",
      message: "You can only manage your own requests.",
      status: 403,
    };
  }

  return { allowed: true };
}

export function getAllowedTransitions(
  currentStatus: RequestStatus,
  role: UserRole,
  isOwner: boolean
): RequestStatus[] {
  return TRANSITION_RULES.filter(
    (rule) =>
      rule.from === currentStatus &&
      rule.role === role &&
      (!rule.requiresOwnership || isOwner)
  ).map((rule) => rule.to);
}

export function isTerminalStatus(
  status: RequestStatus
): boolean {
  return (
    status === "Approved" ||
    status === "Rejected" ||
    status === "Cancelled"
  );
}
