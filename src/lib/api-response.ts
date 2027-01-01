import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/types/api";

export class HttpError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    details?: Record<string, string[]>
  ) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.details = details;
  }
}

export function ok<T>(data: T, status = 200, message?: string) {
  const body: ApiSuccessResponse<T> = message
    ? { success: true, data, message }
    : { success: true, data };
  return NextResponse.json(body, { status });
}

export function fail(
  error: string,
  status = 400,
  details?: Record<string, string[]>
) {
  const body: ApiErrorResponse = details
    ? { success: false, error, details }
    : { success: false, error };
  return NextResponse.json(body, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof HttpError) {
    return fail(error.message, error.status, error.details);
  }

  if (error instanceof SyntaxError) {
    return fail("Invalid JSON payload", 400);
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    return fail("A record with that unique value already exists", 409);
  }

  if (error instanceof Error) {
    if (error.name === "ValidationError") {
      return fail(error.message, 400);
    }
    if (error.name === "CastError") {
      return fail("Invalid identifier format", 400);
    }
    console.error("[API Error]", error);
    return fail(
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message,
      500
    );
  }

  console.error("[API Error]", error);
  return fail("Internal server error", 500);
}
