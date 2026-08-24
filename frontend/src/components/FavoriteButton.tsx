import { useState, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useFavoriteSlugs, useToggleFavoriteMutation } from '../hooks/useFavorites';

type FavoriteButtonVariant = 'card' | 'detail';

interface FavoriteButtonProps {
  slug: string;
  /** `card` is the icon-only heart floating over cover art; `detail` is the labelled pill. */
  variant?: FavoriteButtonVariant;
  className?: string;
}

function HeartIcon({ filled, className }: { filled: boolean; className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}

/**
 * Toggles a game in the signed-in user's favourites. Signed out it sends the
 * visitor to the login screen carrying the current path, so they land back
 * where they were instead of on the catalog.
 */
export function FavoriteButton({ slug, variant = 'card', className = '' }: FavoriteButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const favoriteSlugs = useFavoriteSlugs();
  const toggle = useToggleFavoriteMutation();

  // The heart flips on click and the server response replaces the list a moment
  // later. Until it settles the local guess wins; clearing it on settle means a
  // failed request snaps the heart back to the truth rather than lying.
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const isFavorite = optimistic ?? favoriteSlugs.has(slug);

  const handleClick = (event: MouseEvent) => {
    // The card variant sits on top of a full-card link.
    event.preventDefault();
    event.stopPropagation();

    if (!user) {
      navigate('/entrar', { state: { from: location.pathname } });
      return;
    }

    const next = !isFavorite;
    setOptimistic(next);
    toggle.mutate({ slug, next }, { onSettled: () => setOptimistic(null) });
  };

  const label = isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos';

  if (variant === 'detail') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={isFavorite}
        aria-label={label}
        title={label}
        className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[13px] font-bold transition ${
          isFavorite
            ? 'border-rose-200 bg-rose-50 text-rose-600 hover:border-rose-300'
            : 'border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:text-neutral-900'
        } ${className}`}
      >
        <HeartIcon filled={isFavorite} className="h-4 w-4" />
        {isFavorite ? 'Nos favoritos' : 'Favoritar'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isFavorite}
      aria-label={label}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-sm transition active:scale-90 ${
        isFavorite
          ? 'bg-white text-rose-500 shadow-sm hover:bg-white'
          : 'bg-black/35 text-white hover:bg-black/55'
      } ${className}`}
    >
      <HeartIcon filled={isFavorite} className="h-[18px] w-[18px]" />
    </button>
  );
}
