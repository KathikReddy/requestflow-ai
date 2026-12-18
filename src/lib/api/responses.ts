
import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number = 400,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function successResponse<T>(
  data: T,
  status = 200
) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status }
  );
}

export function errorResponse(
  code: string,
  message: string,
  status = 400,
  details?: unknown
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return errorResponse(
      "VALIDATION_ERROR",
      "The provided input is invalid.",
      400,
      error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (error instanceof AppError) {
    return errorResponse(
      error.code,
      error.message,
      error.status,
      error.details
    );
  }

  console.error("Unexpected API error:", error);

  return errorResponse(
    "INTERNAL_SERVER_ERROR",
    "An unexpected error occurred.",
    500
  );
}

export async function parseJsonBody(
  request: Request
): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(
      "INVALID_JSON",
      "Request body must contain valid JSON.",
      400
    );
  }
}
