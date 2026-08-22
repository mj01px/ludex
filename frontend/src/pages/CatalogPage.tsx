import { useEffect, useState } from 'react';
import type { GameSort } from '../api/games';
import { ApiError } from '../lib/api';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { GameCard } from '../components/GameCard';
import { GameGridSkeleton } from '../components/GameGridSkeleton';
import { Pagination } from '../components/Pagination';
import { PillSelect } from '../components/PillSelect';
import { Reveal } from '../components/landing/Reveal';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGamesQuery, useGenresQuery } from '../hooks/useGames';

const PER_PAGE = 50;

const SORT_OPTIONS: { value: GameSort; label: string }[] = [
  { value: 'name_asc', label: 'Nome (A–Z)' },
  { value: 'name_desc', label: 'Nome (Z–A)' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'recent', label: 'Lançamento' },
];

export function CatalogPage() {
  const [searchInput, setSearchInput] = useState('');
  const [genre, setGenre] = useState<string | null>(null);
  const [sort, setSort] = useState<GameSort>('name_asc');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  // Any change to the filters resets to the first page.
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, genre, sort]);

  const { data: genresData } = useGenresQuery();
  const genres = genresData?.data ?? [];

  const { data, isLoading, isError, error, refetch, isFetching } = useGamesQuery({
    search: debouncedSearch || undefined,
    genre: genre ?? undefined,
    sort,
    page,
    perPage: PER_PAGE,
  });

  const total = data?.meta.total;
  const hasResults = Boolean(data && data.data.length > 0);

  return (
    <div className="flex flex-col gap-8">
      {/* HEADER — same visual language as the landing sections. */}
      <Reveal>
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-[44px]">
            Todos os jogos, com o{' '}
            <span className="animate-[shine_3s_linear_infinite] bg-[length:200%_auto] bg-gradient-to-r from-[#0068F5] via-[#00E8F5] to-[#0068F5] bg-clip-text text-transparent">
              melhor preço
            </span>
            .
          </h1>
          <p className="mt-3 max-w-md text-base text-neutral-600">
            Steam, Epic, GOG, Nuuvem e o preço da própria Ludex, lado a lado.
          </p>
        </div>
      </Reveal>

      {/* FILTER BAR */}
      <div className="flex flex-col gap-4">
        {/* Search + filters */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-neutral-400">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3-3" />
              </svg>
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Buscar por nome..."
              aria-label="Buscar jogos por nome"
              className="w-full rounded-full border border-neutral-200 bg-white py-3 pr-11 pl-11 text-sm text-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,.05)] transition placeholder:text-neutral-400 focus:border-[#0068F5] focus:ring-2 focus:ring-[#0068F5]/20 focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Limpar busca"
                className="absolute top-1/2 right-3 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Genre + sort — custom pill dropdowns. */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <PillSelect
              label="Filtrar por estilo"
              value={genre ?? ''}
              onChange={(value) => setGenre(value || null)}
              disabled={genres.length === 0}
              options={[
                { value: '', label: 'Todos os estilos' },
                ...genres.map((name) => ({ value: name, label: name })),
              ]}
            />

            <PillSelect
              label="Ordenar por"
              triggerPrefix="Ordenar"
              value={sort}
              onChange={(value) => setSort(value as GameSort)}
              options={SORT_OPTIONS}
            />
          </div>
        </div>

        {/* Result count */}
        {total !== undefined && (
          <p className="text-sm text-neutral-500">
            {debouncedSearch ? (
              <>
                <span className="font-semibold text-neutral-900">{total}</span>{' '}
                {total === 1 ? 'resultado' : 'resultados'} para “{debouncedSearch}”
              </>
            ) : (
              <>
                <span className="font-semibold text-neutral-900">{total}</span>{' '}
                {total === 1 ? 'jogo' : 'jogos'}
                {genre ? ` em ${genre}` : ' no catálogo'}
              </>
            )}
          </p>
        )}
      </div>

      {/* GRID */}
      {isLoading ? (
        <GameGridSkeleton />
      ) : isError ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível carregar o catálogo.'}
          onRetry={() => refetch()}
        />
      ) : hasResults ? (
        <div className="flex flex-col gap-10">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {data!.data.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
          <Pagination meta={data!.meta} onPageChange={setPage} isFetching={isFetching} />
        </div>
      ) : (
        <EmptyState message="Nenhum jogo encontrado pra esse filtro." />
      )}
    </div>
  );
}

