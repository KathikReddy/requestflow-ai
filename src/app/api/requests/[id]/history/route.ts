
import { requireAuth } from "@/lib/auth/guard";
import {
  successResponse,
  handleApiError,
} from "@/lib/api/responses";
import { requestIdSchema } from "@/lib/validation/schemas";
import {
  getRequestHistory,
} from "@/services/request.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = await requireAuth();

    const params = await context.params;
    const id = requestIdSchema.parse(params.id);

    const result = await getRequestHistory(supabase, id);

    return successResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}
