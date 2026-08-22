// Password policy, mirrored from the backend RegisterRequest @Pattern so the
// UI can validate live. Keep both in sync.

export interface PasswordRule {
  label: string;
  test: (password: string) => boolean;
}

export const passwordRules: PasswordRule[] = [
  { label: 'Mínimo de 8 caracteres', test: (pw) => pw.length >= 8 },
  { label: 'Uma letra minúscula', test: (pw) => /[a-z]/.test(pw) },
  { label: 'Uma letra maiúscula', test: (pw) => /[A-Z]/.test(pw) },
  { label: 'Um número', test: (pw) => /\d/.test(pw) },
  { label: 'Um símbolo', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

export function passwordScore(password: string): number {
  return passwordRules.filter((rule) => rule.test(password)).length;
}

export function isPasswordStrong(password: string): boolean {
  return passwordScore(password) === passwordRules.length;
}
