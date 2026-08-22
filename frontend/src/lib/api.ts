import type { ApiErrorBody } from '../types/game';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8081';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

interface AuthAccessor {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  onAuthFailure: () => void;
}

let authAccessor: AuthAccessor | null = null;

export function registerAuthAccessor(accessor: AuthAccessor | null): void {
  authAccessor = accessor;
}

async function parseErrorBody(response: Response): Promise<{ error?: ApiErrorBody } | null> {
  return response.json().catch(() => null) as Promise<{ error?: ApiErrorBody } | null>;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = await parseErrorBody(response);
  return new ApiError(response.status, body?.error?.code ?? 'UNKNOWN_ERROR', body?.error?.message ?? response.statusText);
}

async function parseBody<T>(response: Response): Promise<T> {
  // Not every success carries a body: 204 from logout, 202 from resend-code.
  // Reading as text first avoids `response.json()` throwing on an empty body,
  // which used to surface as a failure on endpoints that worked fine.
  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

async function request<T>(path: string, init?: RequestInit, isRetry = false): Promise<T> {
  const accessToken = authAccessor?.getAccessToken();
  const headers: HeadersInit = { 'Content-Type': 'application/json', ...init?.headers };
  if (accessToken) {
    (headers as Record<string, string>).Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  if (response.status === 401 && !isRetry && authAccessor) {
    const newToken = await authAccessor.refreshAccessToken();
    if (newToken) {
      return request<T>(path, init, true);
    }
    authAccessor.onAuthFailure();
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  return parseBody<T>(response);
}

export const api = {
  get: <T>(path: string): Promise<T> => request<T>(path),
  post: <T>(path: string, body?: unknown): Promise<T> =>
    request<T>(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown): Promise<T> =>
    request<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown): Promise<T> =>
    request<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string): Promise<T> => request<T>(path, { method: 'DELETE' }),
};
