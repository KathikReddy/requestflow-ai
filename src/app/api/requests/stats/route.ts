
import { requireAuth } from "@/lib/auth/guard";
import {
  successResponse,
  handleApiError,
} from "@/lib/api/responses";
import {
  getRequestStats,
} from "@/services/request.service";

export async function GET() {
  try {
    const { supabase } = await requireAuth();

    const result = await getRequestStats(supabase);

    return successResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}
