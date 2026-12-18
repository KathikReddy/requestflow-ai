
import type { ApiResponse } from "@/types";

export class ApiClientError extends Error {
  constructor(
    message: string,
    public code: string,
    public status: number,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(endpoint, {
      ...options,
      headers,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      "Unable to connect. Please check your internet connection.",
      "NETWORK_ERROR",
      0
    );
  }

  let result: ApiResponse<T>;

  try {
    result = await response.json();
  } catch {
    throw new ApiClientError(
      "The server returned an unexpected response.",
      "INVALID_RESPONSE",
      response.status
    );
  }

  if (!result.success) {
    throw new ApiClientError(
      result.error.message,
      result.error.code,
      response.status,
      result.error.details
    );
  }

  if (!response.ok) {
    throw new ApiClientError(
      "The request could not be completed.",
      "REQUEST_FAILED",
      response.status
    );
  }

  return result.data;
}
