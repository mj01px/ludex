export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  permissions: string[];
  /** Whether the account confirmed its e-mail. */
  emailVerified: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresInMs: number;
  user: AuthUser;
}

export interface RegistrationResult {
  status: 'VERIFICATION_REQUIRED';
  email: string;
}
