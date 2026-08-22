import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { messageFor } from '../lib/authMessages';
import {
  clearPendingVerificationEmail,
  getPendingVerificationEmail,
  setPendingVerificationEmail,
} from '../lib/authStorage';

const RESEND_COOLDOWN_SECONDS = 60;

export function VerifyEmailPage() {
  const { verifyEmail, resendCode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Prefer the email from navigation state, but fall back to sessionStorage so
  // an accidental reload keeps the user on this screen instead of bouncing back.
  const email = (location.state as { email?: string } | null)?.email ?? getPendingVerificationEmail() ?? '';

  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (email) setPendingVerificationEmail(email);
  }, [email]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  // Reached without an email anywhere — send them back to sign up.
  if (!email) {
    return <Navigate to="/cadastro" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);
    try {
      await verifyEmail(email, code);
      clearPendingVerificationEmail();
      navigate('/catalog', { replace: true });
    } catch (err) {
      setError(messageFor(err, 'Não foi possível verificar o código.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError(null);
    setNotice(null);
    try {
      await resendCode(email);
      setNotice('Enviamos um novo código para o seu email.');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'RATE_LIMITED') {
        setCooldown(RESEND_COOLDOWN_SECONDS);
      }
      setError(messageFor(err, 'Não foi possível reenviar o código.'));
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
            <div className="text-center">
              <h1 className="text-xl font-bold tracking-tight text-neutral-900">Confirme seu email</h1>
              <p className="mx-auto mt-2 max-w-xs text-sm text-neutral-600">
                Enviamos um código de 6 dígitos para <b className="text-neutral-900">{email}</b>. Digite abaixo para
                ativar sua conta.
              </p>
            </div>

            <div>
              <label htmlFor="code" className="mb-2 block text-[11px] font-extrabold tracking-widest text-neutral-500">
                CÓDIGO
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] text-neutral-900 placeholder:text-neutral-300 focus:border-[#0068F5] focus:ring-2 focus:ring-[#0068F5]/20 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            {notice && <p className="text-sm text-green-600">{notice}</p>}

            <button
              type="submit"
              disabled={isSubmitting || code.length !== 6}
              className="mt-1 w-full rounded-full bg-neutral-900 py-3 text-[15px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {isSubmitting ? 'Verificando...' : 'Verificar e entrar'}
            </button>

            <p className="text-center text-sm text-neutral-500">
              Não recebeu?{' '}
              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0}
                className="font-semibold text-[#0068F5] hover:text-[#008DF5] disabled:text-neutral-400"
              >
                {cooldown > 0 ? `Reenviar em ${cooldown}s` : 'Reenviar código'}
              </button>
            </p>
          </div>
        </form>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <p className="text-[11px] font-semibold tracking-widest text-neutral-400">
            © 2026 LUDEX. TODOS OS DIREITOS RESERVADOS.
          </p>
        </footer>
      </main>
    </div>
  );
}
