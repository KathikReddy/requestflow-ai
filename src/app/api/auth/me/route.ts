
import { requireAuth } from "@/lib/auth/guard";
import {
  successResponse,
  handleApiError,
} from "@/lib/api/responses";

export async function GET() {
  try {
    const { user, profile } = await requireAuth();

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
      },
      profile,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
