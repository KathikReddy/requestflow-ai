
import { requireRole } from "@/lib/auth/guard";
import {
  AppError,
  handleApiError,
  parseJsonBody,
  successResponse,
} from "@/lib/api/responses";
import { extractionInputSchema } from "@/lib/validation/schemas";
import { extractRequest } from "@/lib/ai/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { supabase } = await requireRole("Creator");

    const body = await parseJsonBody(request);
    const input = extractionInputSchema.parse(body);

    const { data: allowed, error } = await supabase.rpc(
      "consume_ai_quota"
    );

    if (error) {
      console.error("AI quota verification failed:", error.code);

      throw new AppError(
        "AI_QUOTA_UNAVAILABLE",
        "AI extraction is temporarily unavailable. Please try again.",
        503
      );
    }

    if (allowed !== true) {
      throw new AppError(
        "AI_RATE_LIMIT",
        "You have reached the limit of 10 AI requests per hour. Please try again later or create a request manually.",
        429
      );
    }

    const result = await extractRequest(input.text);

    return successResponse(result);
  } catch (error) {
    return handleApiError(error);
  }
}
