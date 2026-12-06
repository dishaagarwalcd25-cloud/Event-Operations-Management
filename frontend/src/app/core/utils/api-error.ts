import { HttpErrorResponse } from '@angular/common/http';

export interface BackendErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  details?: string[];
}

export interface ApiErrorInfo {
  message: string;
  details: string[];
}

/**
 * Extracts structured `message` and `details` fields from a Spring Boot JSON error response.
 */
export function extractApiError(err: unknown, fallback = 'An unexpected error occurred.'): ApiErrorInfo {
  if (err instanceof HttpErrorResponse) {
    const body = parseErrorBody(err.error);
    if (body) {
      const message =
        typeof body.message === 'string' && body.message.trim().length > 0
          ? body.message.trim()
          : err.message || fallback;
      const details = Array.isArray(body.details)
        ? body.details.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        : [];
      return { message, details };
    }

    if (typeof err.error === 'string' && err.error.trim().length > 0) {
      return { message: err.error.trim(), details: [] };
    }

    if (err.status === 0) {
      return {
        message: 'Unable to reach the backend server. Ensure the Spring Boot API is running on port 8080.',
        details: [],
      };
    }

    return { message: err.message || fallback, details: [] };
  }

  if (err instanceof Error && err.message.trim().length > 0) {
    return { message: err.message, details: [] };
  }

  return { message: fallback, details: [] };
}

function parseErrorBody(raw: unknown): BackendErrorResponse | null {
  if (!raw) {
    return null;
  }
  if (typeof raw === 'object') {
    return raw as BackendErrorResponse;
  }
  if (typeof raw === 'string') {
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as BackendErrorResponse) : null;
    } catch {
      return null;
    }
  }
  return null;
}
