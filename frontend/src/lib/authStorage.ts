const REFRESH_TOKEN_KEY = 'ludex.refreshToken';
const PENDING_VERIFICATION_EMAIL_KEY = 'ludex.pendingVerificationEmail';

export function getStoredRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setStoredRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearStoredRefreshToken(): void {
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

/**
 * The email awaiting verification, kept in sessionStorage so an accidental page
 * reload on the confirmation screen doesn't lose the in-progress signup.
 */
export function getPendingVerificationEmail(): string | null {
  return sessionStorage.getItem(PENDING_VERIFICATION_EMAIL_KEY);
}

export function setPendingVerificationEmail(email: string): void {
  sessionStorage.setItem(PENDING_VERIFICATION_EMAIL_KEY, email);
}

export function clearPendingVerificationEmail(): void {
  sessionStorage.removeItem(PENDING_VERIFICATION_EMAIL_KEY);
}
