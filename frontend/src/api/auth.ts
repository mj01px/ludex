import { api } from '../lib/api';
import type { AuthTokens, AuthUser, RegistrationResult } from '../types/auth';
import type { ApiResponse } from '../types/game';

export function register(
  email: string,
  password: string,
  displayName: string,
): Promise<ApiResponse<RegistrationResult>> {
  return api.post<ApiResponse<RegistrationResult>>('/api/v1/auth/register', { email, password, displayName });
}

export function verifyEmail(email: string, code: string): Promise<ApiResponse<AuthTokens>> {
  return api.post<ApiResponse<AuthTokens>>('/api/v1/auth/verify-email', { email, code });
}

export function resendCode(email: string): Promise<void> {
  return api.post<void>('/api/v1/auth/resend-code', { email });
}

export function login(email: string, password: string): Promise<ApiResponse<AuthTokens>> {
  return api.post<ApiResponse<AuthTokens>>('/api/v1/auth/login', { email, password });
}

export function refresh(refreshToken: string): Promise<ApiResponse<AuthTokens>> {
  return api.post<ApiResponse<AuthTokens>>('/api/v1/auth/refresh', { refreshToken });
}

export function logout(refreshToken: string): Promise<void> {
  return api.post<void>('/api/v1/auth/logout', { refreshToken });
}

export function me(): Promise<ApiResponse<AuthUser>> {
  return api.get<ApiResponse<AuthUser>>('/api/v1/auth/me');
}
