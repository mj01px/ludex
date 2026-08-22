import { ApiError } from './api';

/**
 * Maps backend error codes to friendly, user-facing Portuguese messages. Falls
 * back to the provided default for anything unmapped or non-API errors.
 */
const MESSAGES: Record<string, string> = {
  EMAIL_ALREADY_IN_USE: 'Este e-mail já está cadastrado. Faça login para continuar.',
  INVALID_CREDENTIALS: 'E-mail ou senha incorretos.',
  EMAIL_NOT_VERIFIED: 'Confirme seu e-mail para continuar.',
  INVALID_VERIFICATION_CODE: 'Código inválido ou expirado. Peça um novo e tente de novo.',
  RATE_LIMITED: 'Muitas tentativas. Aguarde um pouco antes de tentar novamente.',
  VALIDATION_ERROR: 'Verifique os dados informados e tente novamente.',
};

export function messageFor(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    return MESSAGES[err.code] ?? err.message ?? fallback;
  }
  return fallback;
}
