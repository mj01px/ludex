import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LudexPriceControl } from '../components/LudexPriceControl';
import { Pagination } from '../components/Pagination';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGameDetailQuery, useGamesQuery } from '../hooks/useGames';
import type { GameSummary } from '../types/game';

const PER_PAGE = 20;

function GameLudexRow({ game }: { game: GameSummary }) {
  const { data } = useGameDetailQuery(game.slug);
  const ludexListing = data?.data.storeListings.find((listing) => listing.store === 'LUDEX');

  return (
    <li className="flex flex-col gap-2 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-neutral-100">
          {game.coverUrl && <img src={game.coverUrl} alt={game.name} className="h-full w-full object-cover" />}
        </div>
        <span className="text-sm font-medium text-neutral-900">{game.name}</span>
      </div>
      <LudexPriceControl slug={game.slug} listing={ludexListing} />
    </li>
  );
}

export function AdminLudexStorePage() {
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch]);

  const { data, isLoading, isError, error, refetch, isFetching } = useGamesQuery({
    search: debouncedSearch || undefined,
    page,
    perPage: PER_PAGE,
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Loja Ludex</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Defina o preço que a Ludex "oferece" por jogo — só pra exibição no comparador, sem venda real.
        </p>
      </div>

      <input
        type="search"
        value={searchInput}
        onChange={(event) => setSearchInput(event.target.value)}
        placeholder="Buscar por nome..."
        className="w-full max-w-sm rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#0068F5] focus:outline-none"
      />

      {isLoading ? (
        <p className="text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível carregar o catálogo.'}
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <ul className="divide-y divide-neutral-200 overflow-hidden rounded-xl ring-1 ring-neutral-200">
            {data.data.map((game) => (
              <GameLudexRow key={game.id} game={game} />
            ))}
          </ul>
          <Pagination meta={data.meta} onPageChange={setPage} isFetching={isFetching} />
        </>
      ) : (
        <EmptyState message="Nenhum jogo encontrado." />
      )}
    </div>
  );
}
