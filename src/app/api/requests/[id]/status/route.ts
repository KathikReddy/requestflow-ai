
import { requireAuth } from "@/lib/auth/guard";
import {
  successResponse,
  handleApiError,
  parseJsonBody,
} from "@/lib/api/responses";
import {
  requestIdSchema,
  transitionRequestSchema,
} from "@/lib/validation/schemas";
import {
  updateRequestStatus,
} from "@/services/request.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, profile } = await requireAuth();

    const params = await context.params;
    const id = requestIdSchema.parse(params.id);

    const body = await parseJsonBody(request);
    const input = transitionRequestSchema.parse(body);

    const result = await updateRequestStatus(
      supabase,
      profile,
      id,
      input.status
    );

    return successResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}
