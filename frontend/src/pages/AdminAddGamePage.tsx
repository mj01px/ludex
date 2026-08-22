import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGameLookupQuery, useIngestGameMutation } from '../hooks/useGames';
import type { GameLookupResult } from '../types/game';

const MIN_QUERY = 2;

/** Shown before anything is typed, where the screen would otherwise be blank. */
const STEPS: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: 'Busque pelo nome',
    body: `A partir de ${MIN_QUERY} letras, direto no acervo da ITAD.`,
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3-3" />
      </>
    ),
  },
  {
    title: 'Adicione ao catálogo',
    body: 'Capa, notas, tags e gêneros vêm junto.',
    icon: <path d="M12 5v14M5 12h14" />,
  },
  {
    title: 'Preços entram na hora',
    body: 'Steam, Epic, GOG e Nuuvem, e depois todo dia às 6h.',
    icon: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 3 3 5-6" />
      </>
    ),
  },
];

function CoverPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-100">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-7 w-7 text-neutral-300"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="m3 16 5-5 4 4 3-3 6 6" />
        <circle cx="9" cy="9" r="1.5" />
      </svg>
    </div>
  );
}

interface ResultCardProps {
  result: GameLookupResult;
  addedSlug: string | undefined;
  isPending: boolean;
  isError: boolean;
  onAdd: () => void;
}

function ResultCard({ result, addedSlug, isPending, isError, onAdd }: ResultCardProps) {
  const slug = addedSlug ?? result.slug;
  const inCatalog = result.alreadyInCatalog || Boolean(addedSlug);

  return (
    <div className="flex flex-col gap-2.5">
      <div
        className={`relative aspect-[2/3] overflow-hidden rounded-2xl bg-neutral-100 ${
          inCatalog ? '' : 'shadow-[0_12px_36px_rgba(0,0,0,.12)]'
        }`}
      >
        {result.coverUrl ? (
          <img
            src={result.coverUrl}
            alt={result.title}
            loading="lazy"
            className={`h-full w-full object-cover ${inCatalog ? 'opacity-45' : ''}`}
          />
        ) : (
          <CoverPlaceholder />
        )}

        {inCatalog && (
          <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 text-[10px] font-extrabold tracking-[0.6px] text-green-700 shadow-[0_2px_8px_rgba(0,0,0,.12)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-3 w-3"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            NO CATÁLOGO
          </span>
        )}
      </div>

      <p className="text-[13px] leading-tight font-bold text-neutral-900">{result.title}</p>

      {inCatalog ? (
        slug ? (
          <Link
            to={`/jogos/${slug}`}
            className="rounded-full border border-neutral-200 py-2 text-center text-xs font-bold text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900"
          >
            Ver jogo
          </Link>
        ) : (
          <span className="rounded-full border border-neutral-200 py-2 text-center text-xs font-bold text-neutral-400">
            Já adicionado
          </span>
        )
      ) : (
        <button
          type="button"
          disabled={isPending}
          onClick={onAdd}
          className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-bold text-white transition ${
            isPending ? 'bg-neutral-600' : 'bg-neutral-900 hover:bg-neutral-800'
          }`}
        >
          {isPending && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
              aria-hidden="true"
              className="h-3 w-3 animate-spin"
            >
              <path d="M12 3a9 9 0 1 0 9 9" />
            </svg>
          )}
          {isPending ? 'Adicionando' : 'Adicionar'}
        </button>
      )}

      {isError && <p className="text-[11.5px] font-semibold text-red-600">Falha ao adicionar. Tenta de novo.</p>}
    </div>
  );
}

export function AdminAddGamePage() {
  const [titleInput, setTitleInput] = useState('');
  const [addedSlugs, setAddedSlugs] = useState<Record<string, string>>({});
  const debouncedTitle = useDebouncedValue(titleInput, 350);

  const { data, isLoading, isError, error, refetch } = useGameLookupQuery(debouncedTitle);
  const mutation = useIngestGameMutation();

  const handleAdd = (result: GameLookupResult) => {
    mutation.mutate(result.itadId, {
      onSuccess: (response) => {
        setAddedSlugs((prev) => ({ ...prev, [result.itadId]: response.data.slug }));
      },
    });
  };

  const typed = titleInput.trim();
  const searched = debouncedTitle.trim();
  const results = data?.data ?? [];
  const inCatalogCount = results.filter((r) => r.alreadyInCatalog || addedSlugs[r.itadId]).length;

  return (
    <div className="flex flex-col">
      {/* The search field is the screen, so it leads and it's large. */}
      <div className="flex flex-col items-center text-center">
        <h1 className="text-[34px] leading-[1.05] font-extrabold tracking-[-1.2px] text-neutral-900">
          Adicionar jogo
        </h1>
        <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-neutral-500">
          Busque na IsThereAnyDeal. Ao adicionar, a Ludex puxa capa, notas, tags e o preço em cada loja acompanhada.
        </p>

        <div className="relative mt-6 w-full max-w-xl">
          <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-neutral-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3-3" />
            </svg>
          </span>
          <input
            type="search"
            value={titleInput}
            onChange={(event) => setTitleInput(event.target.value)}
            placeholder="Nome do jogo..."
            aria-label="Buscar jogo na IsThereAnyDeal"
            className="w-full rounded-full border border-neutral-200 bg-white py-4 pr-6 pl-12 text-base font-semibold text-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,.05)] transition placeholder:font-normal placeholder:text-neutral-400 focus:border-[#0068F5] focus:ring-2 focus:ring-[#0068F5]/20 focus:outline-none"
          />
        </div>

        {typed.length > 0 && typed.length < MIN_QUERY && (
          <p className="mt-3 text-sm text-neutral-400">Digite pelo menos {MIN_QUERY} caracteres.</p>
        )}
      </div>

      {typed.length === 0 ? (
        <div className="mx-auto mt-16 grid w-full max-w-4xl gap-5 sm:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.title} className="rounded-3xl border border-neutral-100 p-6 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#008DF5]/10 text-[#0068F5]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="h-5 w-5"
                >
                  {step.icon}
                </svg>
              </div>
              <p className="mt-3.5 text-[13.5px] font-bold text-neutral-900">{step.title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-neutral-400">{step.body}</p>
            </div>
          ))}
        </div>
      ) : isLoading ? (
        <p className="mt-10 text-center text-sm text-neutral-500">Buscando...</p>
      ) : isError ? (
        <div className="mt-10">
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Não foi possível buscar na ITAD.'}
            onRetry={() => refetch()}
          />
        </div>
      ) : results.length > 0 ? (
        <>
          <div className="mt-11 flex items-baseline justify-between gap-4">
            <p className="text-[13px] text-neutral-500">
              <span className="font-bold text-neutral-900">
                {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
              </span>{' '}
              para “{searched}”
            </p>
            {inCatalogCount > 0 && (
              <p className="text-xs text-neutral-400">
                {inCatalogCount === 1 ? '1 já está' : `${inCatalogCount} já estão`} no catálogo
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {results.map((result) => (
              <ResultCard
                key={result.itadId}
                result={result}
                addedSlug={addedSlugs[result.itadId]}
                isPending={mutation.isPending && mutation.variables === result.itadId}
                isError={mutation.isError && mutation.variables === result.itadId}
                onAdd={() => handleAdd(result)}
              />
            ))}
          </div>
        </>
      ) : searched.length >= MIN_QUERY ? (
        <div className="mt-10">
          <EmptyState message="Nenhum jogo encontrado na ITAD pra essa busca." />
        </div>
      ) : null}
    </div>
  );
}
