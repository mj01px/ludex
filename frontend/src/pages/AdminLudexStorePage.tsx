import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { formatPrice } from '../lib/format';
import { STORE_META } from '../lib/store';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LudexPriceControl } from '../components/LudexPriceControl';
import { Pagination } from '../components/Pagination';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGamesQuery } from '../hooks/useGames';
import type { GameSummary } from '../types/game';

const PER_PAGE = 20;

type PriceFilter = 'all' | 'priced' | 'unpriced';

const FILTERS: { value: PriceFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'priced', label: 'Com preço' },
  { value: 'unpriced', label: 'Sem preço' },
];

const ROW_GRID = 'grid grid-cols-[32px_minmax(0,1fr)_140px_170px_110px] items-center gap-5 px-5';
const HEAD_CELL = 'text-[10px] font-extrabold tracking-[1.4px] whitespace-nowrap text-neutral-400 uppercase';

function GameRow({ game }: { game: GameSummary }) {
  const market = game.lowestMarketPrice;
  const ludex = game.ludexPrice;
  // Carry the currency along so the render needs no non-null assertions.
  const gap = market && ludex ? { value: market.price - ludex.price, currency: ludex.currency } : null;

  return (
    <div
      className={`${ROW_GRID} border-t border-neutral-100 py-3 ${
        ludex ? 'border-l-[3px] border-l-[#0068F5] bg-[#0068F5]/[.035]' : ''
      }`}
    >
      <div className="h-12 w-8 overflow-hidden rounded-md bg-neutral-100">
        {game.coverUrl && <img src={game.coverUrl} alt="" className="h-full w-full object-cover" />}
      </div>

      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-semibold text-neutral-900">{game.name}</p>
        <p className="mt-0.5 text-xs text-neutral-400">
          {game.genres.length > 0 ? game.genres.join(' - ') : 'Sem gênero'}
        </p>
      </div>

      <div className="text-right">
        {market ? (
          <>
            <div className="text-[13.5px] font-semibold text-neutral-900">
              {formatPrice(market.price, market.currency)}
            </div>
            <div className="text-xs text-neutral-400">{STORE_META[market.store].label}</div>
          </>
        ) : (
          <span className="text-[13.5px] font-semibold text-neutral-300">—</span>
        )}
      </div>

      <LudexPriceControl slug={game.slug} price={ludex?.price ?? null} />

      <div className="flex justify-end">
        {gap === null ? (
          <span className="text-[12.5px] text-neutral-300">—</span>
        ) : gap.value > 0 ? (
          <span className="rounded-full bg-[#008DF5]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#0068F5]">
            {formatPrice(gap.value, gap.currency)} abaixo
          </span>
        ) : gap.value < 0 ? (
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
            {formatPrice(-gap.value, gap.currency)} acima
          </span>
        ) : (
          <span className="text-[11px] font-bold text-neutral-400">mesmo preço</span>
        )}
      </div>
    </div>
  );
}

export function AdminLudexStorePage() {
  const [searchInput, setSearchInput] = useState('');
  const [filter, setFilter] = useState<PriceFilter>('all');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, filter]);

  const { data, isLoading, isError, error, refetch, isFetching } = useGamesQuery({
    search: debouncedSearch || undefined,
    page,
    perPage: PER_PAGE,
  });

  const games = data?.data ?? [];
  // The filter narrows the page in hand: the API has no "has a Ludex price"
  // parameter, so counts below describe this page, not the whole catalog.
  const visible = games.filter((game) =>
    filter === 'priced' ? game.ludexPrice !== null : filter === 'unpriced' ? game.ludexPrice === null : true,
  );
  const pricedCount = games.filter((game) => game.ludexPrice !== null).length;

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[30px] leading-[1.05] font-extrabold tracking-[-1px] text-neutral-900">Loja Ludex</h1>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-xs">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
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
              className="w-full rounded-[10px] border border-neutral-200 bg-white py-2.5 pr-4 pl-9 text-[13.5px] text-neutral-900 transition placeholder:text-neutral-400 focus:border-[#0068F5] focus:ring-[3px] focus:ring-[#0068F5]/15 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-[10px] bg-neutral-100 p-1">
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setFilter(option.value)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] transition ${
                  filter === option.value
                    ? 'bg-white font-bold text-neutral-900 shadow-[0_1px_3px_rgba(0,0,0,.08)]'
                    : 'font-semibold text-neutral-500 hover:text-neutral-800'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {games.length > 0 && (
        <p className="mt-3 text-[13px] text-neutral-500">
          {pricedCount === 1 ? '1 jogo com preço' : `${pricedCount} jogos com preço`}
          <span> de {games.length} nesta página</span>
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <div className="mt-6">
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Não foi possível carregar o catálogo.'}
            onRetry={() => refetch()}
          />
        </div>
      ) : visible.length > 0 ? (
        <>
          <div className="mt-4 rounded-2xl border border-neutral-200">
            <div className={`${ROW_GRID} rounded-t-2xl bg-neutral-50 py-2.5`}>
              <div />
              <div className={HEAD_CELL}>Jogo</div>
              <div className={`${HEAD_CELL} text-right`}>Menor do mercado</div>
              <div className={HEAD_CELL}>Preço Ludex</div>
              <div className={`${HEAD_CELL} text-right`}>Diferença</div>
            </div>

            {visible.map((game) => (
              <GameRow key={game.id} game={game} />
            ))}
          </div>

          <div className="mt-4">
            <Pagination meta={data!.meta} onPageChange={setPage} isFetching={isFetching} />
          </div>
        </>
      ) : (
        <div className="mt-6">
          <EmptyState
            message={
              filter === 'priced'
                ? 'Nenhum jogo desta página tem preço da Ludex.'
                : filter === 'unpriced'
                  ? 'Todos os jogos desta página já têm preço.'
                  : 'Nenhum jogo encontrado.'
            }
          />
        </div>
      )}
    </div>
  );
}
