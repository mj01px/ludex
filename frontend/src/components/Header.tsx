import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-10 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-xl font-semibold tracking-tight text-neutral-100">
          Lud<span className="text-violet-400">ex</span>
        </Link>
        <div className="flex items-center gap-4">
          <p className="hidden text-sm text-neutral-500 sm:block">
            Compare preços. Encontre seu próximo jogo.
          </p>
          {user?.role === 'ADMIN' && (
            <Link to="/admin/adicionar" className="text-xs text-neutral-600 hover:text-neutral-400">
              + adicionar jogo
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-neutral-400">{user.displayName}</span>
              <button type="button" onClick={handleLogout} className="text-neutral-600 hover:text-neutral-400">
                Sair
              </button>
            </div>
          ) : (
            <Link to="/entrar" className="text-sm text-neutral-400 hover:text-neutral-200">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
