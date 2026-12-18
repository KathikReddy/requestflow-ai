
import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/lib/api/responses";
import { validateTransition } from "@/lib/workflow/transitions";
import type {
  CreateRequestInput,
  RequestQuery,
} from "@/lib/validation/schemas";
import type {
  Profile,
  RequestRecord,
  RequestStatus,
  RequestHistory,
} from "@/types";

export async function listRequests(
  supabase: SupabaseClient,
  query: RequestQuery
) {
  const { page, limit, status, search } = query;
  const start = (page - 1) * limit;
  const end = start + limit - 1;

  let builder = supabase
    .from("requests")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status) {
    builder = builder.eq("status", status);
  }

  if (search) {
    const escaped = search.replace(/[\\%_]/g, "\\$&");
    builder = builder.ilike("title", `%${escaped}%`);
  }

  const { data, error, count } = await builder.range(
    start,
    end
  );

  if (error) {
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to retrieve requests.",
      500
    );
  }

  return {
    requests: (data ?? []) as RequestRecord[],
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  };
}

export async function createRequest(
  supabase: SupabaseClient,
  profile: Profile,
  input: CreateRequestInput
) {
  if (profile.role !== "Creator") {
    throw new AppError(
      "FORBIDDEN",
      "Only creators can create requests.",
      403
    );
  }

  const { data, error } = await supabase
    .from("requests")
    .insert({
      title: input.title,
      description: input.description,
      created_by: profile.id,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "42501") {
      throw new AppError(
        "FORBIDDEN",
        "You cannot create this request.",
        403
      );
    }

    if (error.code === "23514") {
      throw new AppError(
        "VALIDATION_ERROR",
        "Request data violates database constraints.",
        400
      );
    }

    throw new AppError(
      "DATABASE_ERROR",
      "Unable to create request.",
      500
    );
  }

  return data as RequestRecord;
}

export async function getRequestById(
  supabase: SupabaseClient,
  id: string
) {
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to retrieve request.",
      500
    );
  }

  if (!data) {
    throw new AppError(
      "NOT_FOUND",
      "Request not found or inaccessible.",
      404
    );
  }

  return data as RequestRecord;
}

export async function updateRequestStatus(
  supabase: SupabaseClient,
  profile: Profile,
  id: string,
  targetStatus: RequestStatus
) {
  const request = await getRequestById(supabase, id);

  const validation = validateTransition(
    request.status,
    targetStatus,
    profile.role,
    request.created_by === profile.id
  );

  if (!validation.allowed) {
    throw new AppError(
      validation.code,
      validation.message,
      validation.status
    );
  }

  const { data, error } = await supabase
    .from("requests")
    .update({ status: targetStatus })
    .eq("id", id)
    .eq("status", request.status)
    .select("*")
    .maybeSingle();

  if (error) {
    if (error.code === "42501") {
      throw new AppError(
        "FORBIDDEN",
        "You cannot perform this transition.",
        403
      );
    }

    if (error.code === "23514") {
      throw new AppError(
        "INVALID_TRANSITION",
        "This status transition is not permitted.",
        409
      );
    }

    throw new AppError(
      "DATABASE_ERROR",
      "Unable to update request status.",
      500
    );
  }

  if (!data) {
    throw new AppError(
      "CONFLICT",
      "The request has changed. Refresh and try again.",
      409
    );
  }

  return data as RequestRecord;
}

export async function getRequestHistory(
  supabase: SupabaseClient,
  id: string
) {
  await getRequestById(supabase, id);

  const { data, error } = await supabase
    .from("request_history")
    .select("*")
    .eq("request_id", id)
    .order("created_at", { ascending: true });

  if (error) {
    throw new AppError(
      "DATABASE_ERROR",
      "Unable to retrieve request history.",
      500
    );
  }

  return (data ?? []) as RequestHistory[];
}

export async function getRequestStats(
  supabase: SupabaseClient
) {
  const statuses: RequestStatus[] = [
    "Draft",
    "Submitted",
    "Approved",
    "Rejected",
    "Cancelled",
  ];

  const results = await Promise.all(
    statuses.map(async (status) => {
      const { count, error } = await supabase
        .from("requests")
        .select("id", { count: "exact", head: true })
        .eq("status", status);

      if (error) {
        throw new AppError(
          "DATABASE_ERROR",
          "Unable to retrieve dashboard statistics.",
          500
        );
      }

      return [status, count ?? 0] as const;
    })
  );

  const counts = Object.fromEntries(results) as Record<
    RequestStatus,
    number
  >;

  return {
    total: Object.values(counts).reduce(
      (sum, count) => sum + count,
      0
    ),
    ...counts,
  };
}
