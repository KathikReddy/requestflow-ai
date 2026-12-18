
import { requireAuth, requireRole } from "@/lib/auth/guard";
import {
  successResponse,
  handleApiError,
  parseJsonBody,
} from "@/lib/api/responses";
import {
  createRequestSchema,
  requestQuerySchema,
} from "@/lib/validation/schemas";
import {
  createRequest,
  listRequests,
} from "@/services/request.service";

export async function GET(request: Request) {
  try {
    const { supabase } = await requireAuth();

    const url = new URL(request.url);

    const query = requestQuerySchema.parse(
      Object.fromEntries(url.searchParams.entries())
    );

    const result = await listRequests(supabase, query);

    return successResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, profile } =
      await requireRole("Creator");

    const body = await parseJsonBody(request);
    const input = createRequestSchema.parse(body);

    const result = await createRequest(
      supabase,
      profile,
      input
    );

    return successResponse(result, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
