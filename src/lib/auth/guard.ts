
import { createClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/api/responses";
import type { Profile, UserRole } from "@/types";

export async function requireAuth() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new AppError(
      "UNAUTHORIZED",
      "Please sign in to continue.",
      401
    );
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, role, created_at")
      .eq("id", user.id)
      .maybeSingle();

  if (profileError) {
    throw new AppError(
      "PROFILE_ERROR",
      "Unable to retrieve user profile.",
      500
    );
  }

  if (!profile) {
    throw new AppError(
      "PROFILE_NOT_FOUND",
      "User profile is not available.",
      403
    );
  }

  if (
    profile.role !== "Creator" &&
    profile.role !== "Reviewer"
  ) {
    throw new AppError(
      "FORBIDDEN",
      "Your account has an invalid role.",
      403
    );
  }

  return {
    supabase,
    user,
    profile: profile as Profile,
  };
}

export async function requireRole(
  ...allowedRoles: UserRole[]
) {
  const context = await requireAuth();

  if (!allowedRoles.includes(context.profile.role)) {
    throw new AppError(
      "FORBIDDEN",
      "You do not have permission to perform this action.",
      403
    );
  }

  return context;
}
