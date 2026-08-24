import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCartSlugs, useToggleCartMutation } from '../hooks/useCart';

interface AddToCartButtonProps {
  slug: string;
  /** False when the game has no Ludex price — there is nothing to sell. */
  purchasable: boolean;
}

/**
 * Buy button for the game page. Signed out, it routes to login and comes back;
 * already in the cart, it flips to a link to the cart rather than adding twice.
 */
export function AddToCartButton({ slug, purchasable }: AddToCartButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const cartSlugs = useCartSlugs();
  const mutation = useToggleCartMutation();

  const inCart = cartSlugs.has(slug);

  if (!purchasable) {
    return (
      <span className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 px-6 py-3.5 text-sm font-bold text-neutral-400">
        Sem preço da Ludex
      </span>
    );
  }

  if (inCart) {
    return (
      <button
        type="button"
        onClick={() => navigate('/carrinho')}
        className="inline-flex items-center gap-2 rounded-full border border-[#0068F5]/40 bg-[#0068F5]/[.06] px-6 py-3.5 text-sm font-bold text-[#0068F5] transition hover:bg-[#0068F5]/10"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-4 w-4"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
        No carrinho
      </button>
    );
  }

  const handleClick = () => {
    if (!user) {
      navigate('/entrar', { state: { from: location.pathname } });
      return;
    }
    mutation.mutate({ slug, next: true });
  };

  return (
    <button
      type="button"
      disabled={mutation.isPending}
      onClick={handleClick}
      className="inline-flex items-center gap-2.5 rounded-full bg-[#0068F5] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#008DF5] disabled:opacity-50"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <circle cx="8" cy="21" r="1" />
        <circle cx="19" cy="21" r="1" />
        <path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 7H5.1" />
      </svg>
      {mutation.isPending ? 'Adicionando' : 'Adicionar ao carrinho'}
    </button>
  );
}
