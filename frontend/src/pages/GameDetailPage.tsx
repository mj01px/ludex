import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { formatDate, formatPrice } from '../lib/format';
import { STORE_META } from '../lib/store';
import { EmptyState } from '../components/EmptyState';
import { AddToCartButton } from '../components/AddToCartButton';
import { FavoriteButton } from '../components/FavoriteButton';
import { ErrorState } from '../components/ErrorState';
import { GameDetailSkeleton } from '../components/GameDetailSkeleton';
import { GameSummaryPanel } from '../components/GameSummaryPanel';
import { RatingsRow } from '../components/RatingsRow';
import { SimilarGames } from '../components/SimilarGames';
import { useGameDetailQuery, useSimilarGamesQuery } from '../hooks/useGames';
import type { StoreListing } from '../types/game';

/** A listing that actually carries a price, so comparisons need no null checks. */
type PricedListing = StoreListing & { price: number };

function isPriced(listing: StoreListing): listing is PricedListing {
  return listing.price !== null;
}

export function GameDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, isLoading, isError, error, refetch } = useGameDetailQuery(slug);
  const { data: similarData } = useSimilarGamesQuery(slug);

  if (isLoading) {
    return <GameDetailSkeleton />;
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return notFound ? (
      <EmptyState message="Esse jogo não está no catálogo." />
    ) : (
      <ErrorState message="Não foi possível carregar esse jogo." onRetry={() => refetch()} />
    );
  }

  if (!data) {
    return null;
  }

  const game = data.data;
  const priced = game.storeListings.filter(isPriced);
  const cheapest = priced.length > 0 ? priced.reduce((a, b) => (b.price < a.price ? b : a)) : null;
  // Only Ludex's own price is buyable — the rest are other stores' listings.
  const ludexListing = game.storeListings.find((listing) => listing.store === 'LUDEX');

  // Priced stores first, cheapest to dearest; unavailable ones sink to the bottom.
  const rows = [...game.storeListings].sort((a, b) => {
    if (a.price === null) return b.price === null ? 0 : 1;
    if (b.price === null) return -1;
    return a.price - b.price;
  });

  return (
    <div className="flex flex-col">
      {/* BREADCRUMB */}
      <nav className="mb-7 flex items-center gap-2 text-[13px] font-semibold text-neutral-400">
        <Link to="/catalog" className="text-[#0068F5] transition hover:text-[#008DF5]">
          Catálogo
        </Link>
        {game.genres[0] && (
          <>
            <span aria-hidden="true">/</span>
            <span>{game.genres[0]}</span>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="truncate text-neutral-600">{game.name}</span>
      </nav>

      {/* IDENTITY — art is small on purpose; the price is the subject. */}
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="w-44 shrink-0">
          <div className="aspect-[2/3] overflow-hidden rounded-2xl bg-neutral-100 shadow-[0_12px_36px_rgba(0,0,0,.12)]">
            {game.coverUrl && <img src={game.coverUrl} alt={game.name} className="h-full w-full object-cover" />}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            {game.genres.map((genre) => (
              <span key={genre} className="rounded-full bg-neutral-100 px-3 py-1.5 text-[11px] font-bold text-neutral-600">
                {genre}
              </span>
            ))}
            {game.platforms.length > 0 && (
              <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[11px] font-bold text-neutral-600">
                {game.platforms.join(' - ')}
              </span>
            )}
          </div>

          <h1 className="mt-3.5 text-[34px] leading-[1.05] font-extrabold tracking-[-1.6px] text-neutral-900 sm:text-[44px]">
            {game.name}
          </h1>

          {(game.developer || game.publisher) && (
            <p className="mt-3 text-sm text-neutral-500">
              {[game.developer, game.publisher].filter(Boolean).join(' - ')}
            </p>
          )}

          {game.releaseDate && (
            <p className="mt-1.5 text-sm text-neutral-500">
              Data de lançamento: <span className="font-semibold text-neutral-700">{formatDate(game.releaseDate)}</span>
            </p>
          )}

          <RatingsRow ratings={game.ratings} players={game.players} />

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <AddToCartButton slug={game.slug} purchasable={ludexListing?.price != null} />
            <FavoriteButton slug={game.slug} variant="detail" />
          </div>
        </div>

      </div>

      {/* STORE TABLE — the core of the page. */}
      <section className="mt-14">
        <h2 className="text-[22px] font-extrabold tracking-[-0.6px] text-neutral-900">Todas as lojas</h2>

        {rows.length === 0 ? (
          <p className="mt-5 text-sm text-neutral-500">Nenhuma loja com preço cadastrado ainda.</p>
        ) : (
          <div className="mt-5 overflow-hidden rounded-3xl border border-neutral-200">
            {rows.map((listing, index) => {
              const isCheapest = cheapest !== null && listing.store === cheapest.store;

              return (
                <div
                  key={listing.store}
                  className={`grid items-center gap-5 px-6 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,130px)_minmax(0,150px)] ${
                    index > 0 ? 'border-t border-neutral-100' : ''
                  } ${isCheapest ? 'border-l-[3px] border-l-[#0068F5] bg-[#0068F5]/[.04]' : ''} ${
                    listing.price === null ? 'opacity-55' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-neutral-900">{STORE_META[listing.store].label}</span>
                    {isCheapest && (
                      <span className="rounded-full bg-[#0068F5] px-2.5 py-1 text-[10px] font-extrabold tracking-[1px] text-white">
                        MENOR PREÇO
                      </span>
                    )}
                    {listing.price === null && (
                      <span className="text-[13px] text-neutral-500">Não disponível nesta loja</span>
                    )}
                  </div>

                  <div className="text-lg font-extrabold tracking-[-0.6px] text-neutral-900 sm:text-right sm:text-[22px]">
                    {listing.price !== null ? formatPrice(listing.price, listing.currency) : '—'}
                  </div>

                  <div className="sm:flex sm:justify-end">
                    {listing.externalUrl ? (
                      <a
                        href={listing.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-block rounded-full px-5 py-2.5 text-[13px] font-bold transition ${
                          isCheapest
                            ? 'bg-neutral-900 text-white hover:bg-neutral-800'
                            : 'border border-neutral-200 text-neutral-600 hover:border-neutral-300'
                        }`}
                      >
                        Ver loja
                      </a>
                    ) : (
                      listing.price !== null && <span className="text-[13px] text-neutral-400">Sem link</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <GameSummaryPanel game={game} />

      {similarData && similarData.data.length > 0 && <SimilarGames games={similarData.data} />}
    </div>
  );
}
