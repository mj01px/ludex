import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCartCount } from '../hooks/useCart';
import { PillSelect } from './PillSelect';

// Admin sections are grouped so the fixed-width nav stays short as they grow.
// A group only renders once the user holds at least one of its permissions.
const ADMIN_GROUPS = [
  {
    label: 'Jogos',
    items: [
      { to: '/admin/adicionar', label: 'Adicionar jogo', permission: 'games.manage' },
      { to: '/admin/loja', label: 'Loja Ludex', permission: 'games.price.manage' },
    ],
  },
  {
    label: 'Acessos',
    items: [
      { to: '/admin/usuarios', label: 'Usuários', permission: 'users.manage' },
      { to: '/admin/cargos', label: 'Cargos', permission: 'roles.manage' },
    ],
  },
] as const;

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `transition ${isActive ? 'text-[#00B8F5]' : 'text-white hover:text-[#00B8F5]'}`;

/** Icon-only header action, labelled for screen readers. */
function IconLink({ to, label, children }: { to: string; label: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      aria-label={label}
      title={label}
      className={({ isActive }) =>
        `relative rounded-full p-2 transition ${
          isActive ? 'bg-white/10 text-[#00B8F5]' : 'text-white/80 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  );
}

export function Header() {
  const { user, logout } = useAuth();
  const cartCount = useCartCount();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const adminGroups = ADMIN_GROUPS.map((group) => ({
    label: group.label,
    options: group.items
      .filter((item) => user?.permissions.includes(item.permission))
      .map((item) => ({ value: item.to, label: item.label })),
  })).filter((group) => group.options.length > 0);

  return (
    // Signed out the pill keeps the landing nav's fixed 589px, with justify-between
    // pushing the two groups apart. Signed in the item count varies with the user's
    // permissions, so it hugs its content instead — a fixed width would leave a
    // stretch of dead black in the middle.
    <nav
      className={`fixed top-4 left-1/2 z-50 flex ${
        user ? 'w-auto gap-6' : 'w-[589px] justify-between'
      } max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center rounded-full bg-neutral-900 py-2.5 pr-2.5 pl-4 whitespace-nowrap shadow-[0_12px_32px_rgba(0,0,0,.28)]`}
    >
      {/* Left — logo + nav links */}
      <div className="flex items-center">
        <Link to="/catalog" aria-label="Ludex — catálogo" className="border-r border-white/15 py-1.5 pr-4">
          <img src="/logos/ludex-white.png" alt="Ludex" className="h-5 w-auto" />
        </Link>
        <div className="hidden items-center gap-5 px-4 text-[13.5px] font-semibold md:flex">
          <NavLink to="/catalog" className={linkClass}>
            Catálogo
          </NavLink>
          {adminGroups.map((group) => (
            <PillSelect
              key={group.label}
              tone="dark"
              label={group.label}
              triggerLabel={group.label}
              value={pathname}
              options={group.options}
              onChange={(to) => navigate(to)}
            />
          ))}
          {user && (
            <NavLink to="/perfil" className={linkClass}>
              Ver perfil
            </NavLink>
          )}
        </div>
      </div>

      {/* Right — account */}
      <div className="flex items-center gap-1">
        {user ? (
          <>
            <IconLink to="/favoritos" label="Favoritos">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-[18px] w-[18px]"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
            </IconLink>

            <IconLink to="/carrinho" label={cartCount > 0 ? `Carrinho (${cartCount})` : 'Carrinho'}>
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#00E8F5] px-1 text-[10px] font-extrabold text-neutral-900">
                  {cartCount}
                </span>
              )}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="h-[18px] w-[18px]"
              >
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 7H5.1" />
              </svg>
            </IconLink>

            <button
              type="button"
              onClick={handleLogout}
              className="ml-1 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-neutral-900 transition hover:bg-[#00B8F5]"
            >
              Sair
            </button>
          </>
        ) : (
          <>
            <Link to="/entrar" className="px-3 text-[13.5px] font-semibold text-white hover:text-[#00B8F5]">
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-neutral-900 transition hover:bg-[#00B8F5]"
            >
              Criar conta
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
