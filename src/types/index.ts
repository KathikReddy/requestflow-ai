
export const USER_ROLES = ["Creator", "Reviewer"] as const;

export const REQUEST_STATUSES = [
  "Draft",
  "Submitted",
  "Approved",
  "Rejected",
  "Cancelled",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface RequestRecord {
  id: string;
  title: string;
  description: string;
  status: RequestStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface RequestHistory {
  id: string;
  request_id: string;
  actor_id: string;
  from_status: RequestStatus | null;
  to_status: RequestStatus;
  created_at: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
