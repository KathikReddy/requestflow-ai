
import { successResponse } from "@/lib/api/responses";

export async function GET() {
  return successResponse({
    service: "RequestFlow AI",
    status: "healthy",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
}
