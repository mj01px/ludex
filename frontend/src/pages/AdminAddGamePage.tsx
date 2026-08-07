import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '../lib/api';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGameLookupQuery, useIngestGameMutation } from '../hooks/useGames';
import type { GameLookupResult } from '../types/game';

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

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Adicionar jogo</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Busca no ITAD por nome. Adicionar puxa metadados, notas e preço nas lojas rastreadas.
        </p>
        <p className="mt-1 text-xs text-amber-400">
          Ferramenta interna sem autenticação — não compartilhe essa URL publicamente.
        </p>
      </div>

      <input
        type="search"
        value={titleInput}
        onChange={(event) => setTitleInput(event.target.value)}
        placeholder="Nome do jogo..."
        className="w-full max-w-sm rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:border-violet-500 focus:outline-none"
      />

      {titleInput.trim().length > 0 && titleInput.trim().length < 2 && (
        <p className="text-sm text-neutral-500">Digite pelo menos 2 caracteres.</p>
      )}

      {isLoading ? (
        <p className="text-sm text-neutral-500">Buscando...</p>
      ) : isError ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível buscar no ITAD.'}
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <ul className="divide-y divide-neutral-800 overflow-hidden rounded-xl ring-1 ring-neutral-800">
          {data.data.map((result) => {
            const addedSlug = addedSlugs[result.itadId];
            const isThisPending = mutation.isPending && mutation.variables === result.itadId;
            const isThisError = mutation.isError && mutation.variables === result.itadId;
            const alreadyKnown = result.alreadyInCatalog || Boolean(addedSlug);

            return (
              <li key={result.itadId} className="flex items-center gap-4 bg-neutral-900 px-4 py-3">
                <div className="h-16 w-11 shrink-0 overflow-hidden rounded bg-neutral-800">
                  {result.coverUrl && (
                    <img src={result.coverUrl} alt={result.title} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-100">{result.title}</p>
                  {isThisError && <p className="mt-0.5 text-xs text-red-400">Falha ao adicionar. Tenta de novo.</p>}
                </div>
                {alreadyKnown ? (
                  <Link
                    to={addedSlug ? `/jogos/${addedSlug}` : '#'}
                    className="shrink-0 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25"
                  >
                    {addedSlug ? 'Ver jogo' : 'Já no catálogo'}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={isThisPending}
                    onClick={() => handleAdd(result)}
                    className="shrink-0 rounded-full bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-300 hover:bg-violet-500/25 disabled:opacity-50"
                  >
                    {isThisPending ? 'Adicionando...' : 'Adicionar'}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : debouncedTitle.trim().length >= 2 ? (
        <EmptyState message="Nenhum jogo encontrado no ITAD pra essa busca." />
      ) : null}
    </div>
  );
}
