import { Link } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { ErrorState } from '../components/ErrorState';
import { GameCard } from '../components/GameCard';
import { GameGridSkeleton } from '../components/GameGridSkeleton';
import { useFavoritesQuery } from '../hooks/useFavorites';

export function FavoritesPage() {
  const { data, isLoading, isError, error, refetch } = useFavoritesQuery();
  const favorites = data?.data ?? [];

  const isEmpty = !isLoading && !isError && favorites.length === 0;

  return (
    // Empty, this is the cart's empty screen down to the width; with favourites
    // the grid needs the full page.
    <div className={isEmpty ? 'mx-auto flex max-w-3xl flex-col' : 'flex flex-col gap-8'}>
      <div>
        <h1 className="text-[34px] leading-[1.05] font-extrabold tracking-[-1.2px] text-neutral-900">Favoritos</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-neutral-500">
          Os jogos que você marcou para acompanhar de preço.
        </p>
      </div>

      {isLoading ? (
        <GameGridSkeleton count={5} />
      ) : isError ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível carregar seus favoritos.'}
          onRetry={() => refetch()}
        />
      ) : favorites.length === 0 ? (
        // Same panel as the empty cart, so the two "nothing here yet" screens read
        // as one thing.
        <div className="mt-8 flex flex-col items-center gap-4 rounded-3xl border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-10 w-10 text-neutral-300"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8l8.8 8.8 8.8-8.8a5.5 5.5 0 0 0 0-7.8z" />
          </svg>
          <div>
            <p className="text-base font-bold text-neutral-900">Você ainda não favoritou nenhum jogo.</p>
            <p className="mt-1 text-sm text-neutral-500">
              Toque no coração de qualquer jogo do catálogo para guardá-lo aqui.
            </p>
          </div>
          <Link
            to="/catalog"
            className="mt-1 rounded-full bg-neutral-900 px-6 py-3 text-[13px] font-bold text-white transition hover:bg-neutral-800"
          >
            Explorar o catálogo
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <p className="text-sm text-neutral-500">
            <span className="font-semibold text-neutral-900">{favorites.length}</span>{' '}
            {favorites.length === 1 ? 'jogo favoritado' : 'jogos favoritados'}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {favorites.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
