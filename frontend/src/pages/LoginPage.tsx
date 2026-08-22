import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { messageFor } from '../lib/authMessages';
import { setPendingVerificationEmail } from '../lib/authStorage';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/catalog';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // Credentials are valid but the email isn't confirmed yet — route to the
      // verification step. The backend has already reissued a fresh code at this
      // point, so any code from an earlier attempt is now void.
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_VERIFIED') {
        setPendingVerificationEmail(email);
        navigate('/verificar-email', { state: { email } });
        return;
      }
      setError(messageFor(err, 'Não foi possível entrar.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center overflow-x-hidden bg-white px-4 py-12 text-neutral-900">
      <main className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="mb-8 flex justify-center">
          <img src="/logos/ludex-black.png" alt="Ludex" className="h-9 w-auto" />
        </Link>

        {/* Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-neutral-100 bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,.08)]"
        >
          <div className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-[11px] font-extrabold tracking-widest text-neutral-500">
                E-MAIL
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="exemplo@ludex.com"
                className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#0068F5] focus:ring-2 focus:ring-[#0068F5]/20 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-[11px] font-extrabold tracking-widest text-neutral-500">
                SENHA
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#0068F5] focus:ring-2 focus:ring-[#0068F5]/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-neutral-400 transition hover:text-neutral-600"
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19M6.61 6.61A18.5 18.5 0 0 0 2 12s3 8 10 8a9.12 9.12 0 0 0 5.39-1.61" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <path d="m2 2 20 20" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                      <path d="M2 12s3-8 10-8 10 8 10 8-3 8-10 8-10-8-10-8Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 accent-[#0068F5] focus:ring-[#0068F5]"
                />
                Manter conectado
              </label>
              <a href="#" className="text-sm font-semibold text-[#0068F5] hover:text-[#008DF5]">
                Esqueceu a senha?
              </a>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Primary action — same pill as the landing hero CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 w-full rounded-full bg-neutral-900 py-3 text-[15px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>

            <p className="text-center text-sm text-neutral-500">
              Não tem conta?{' '}
              <Link to="/cadastro" className="font-semibold text-[#0068F5] hover:text-[#008DF5]">
                Criar conta
              </Link>
            </p>
          </div>
        </form>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <div className="flex items-center justify-center gap-3 text-xs text-neutral-400">
            <a href="#" className="hover:text-neutral-600">
              Termos e condições
            </a>
            <span>·</span>
            <a href="#" className="hover:text-neutral-600">
              Política de privacidade
            </a>
          </div>
          <p className="mt-3 text-[11px] font-semibold tracking-widest text-neutral-400">
            © 2026 LUDEX. TODOS OS DIREITOS RESERVADOS.
          </p>
        </footer>
      </main>
    </div>
  );
}
