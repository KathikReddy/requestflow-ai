
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";
import {
  AppError,
  successResponse,
  handleApiError,
  parseJsonBody,
} from "@/lib/api/responses";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const input = loginSchema.parse(body);

    const supabase = await createClient();

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: input.email,
        password: input.password,
      });

    if (error || !data.user) {
      throw new AppError(
        "INVALID_CREDENTIALS",
        "Unable to sign in. Check your credentials and try again.",
        401
      );
    }

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .eq("id", data.user.id)
        .maybeSingle();

    if (profileError || !profile) {
      await supabase.auth.signOut();

      throw new AppError(
        "PROFILE_ERROR",
        "Unable to access your account profile.",
        403
      );
    }

    return successResponse({
      user: {
        id: data.user.id,
        email: data.user.email,
      },
      profile,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
