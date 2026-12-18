
import { requireAuth } from "@/lib/auth/guard";
import {
  successResponse,
  handleApiError,
} from "@/lib/api/responses";
import { requestIdSchema } from "@/lib/validation/schemas";
import { getRequestById } from "@/services/request.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase } = await requireAuth();
    const params = await context.params;
    const id = requestIdSchema.parse(params.id);

    const result = await getRequestById(supabase, id);

    return successResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}
