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
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/">
          <img src="/logos/ludex-black.png" alt="Ludex" className="h-6 w-auto" />
        </Link>
        <div className="flex items-center gap-4">
          <p className="hidden text-sm text-neutral-500 sm:block">
            Compare preços. Encontre seu próximo jogo.
          </p>
          {user?.permissions.includes('games.manage') && (
            <Link to="/admin/adicionar" className="text-xs text-neutral-500 hover:text-[#0068F5]">
              + adicionar jogo
            </Link>
          )}
          {user?.permissions.includes('games.price.manage') && (
            <Link to="/admin/loja" className="text-xs text-neutral-500 hover:text-[#0068F5]">
              loja ludex
            </Link>
          )}
          {user?.permissions.includes('users.manage') && (
            <Link to="/admin/usuarios" className="text-xs text-neutral-500 hover:text-[#0068F5]">
              usuários
            </Link>
          )}
          {user?.permissions.includes('roles.manage') && (
            <Link to="/admin/cargos" className="text-xs text-neutral-500 hover:text-[#0068F5]">
              cargos
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-neutral-600">{user.displayName}</span>
              <button type="button" onClick={handleLogout} className="text-neutral-500 hover:text-neutral-800">
                Sair
              </button>
            </div>
          ) : (
            <Link to="/entrar" className="text-sm text-neutral-600 hover:text-neutral-900">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
