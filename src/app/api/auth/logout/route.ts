
import { createClient } from "@/lib/supabase/server";
import {
  AppError,
  successResponse,
  handleApiError,
} from "@/lib/api/responses";

export async function POST() {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw new AppError(
        "LOGOUT_ERROR",
        "Unable to sign out.",
        500
      );
    }

    return successResponse({
      message: "Signed out successfully.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
