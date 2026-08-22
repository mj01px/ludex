import { keepPreviousData, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getGame,
  getSimilarGames,
  ingestGameByItadId,
  listGames,
  listGenres,
  lookupGames,
  removeLudexPrice,
  setLudexPrice,
  type ListGamesParams,
} from '../api/games';

export function useGamesQuery(params: ListGamesParams) {
  return useQuery({
    queryKey: ['games', params],
    queryFn: () => listGames(params),
    placeholderData: keepPreviousData,
  });
}

export function useGenresQuery() {
  return useQuery({
    queryKey: ['games', 'genres'],
    queryFn: () => listGenres(),
    staleTime: 10 * 60 * 1000,
  });
}

// Curated set of games shown somewhere at once (e.g. the landing hero).
// Reuses the ['game', slug] key, so a visit to the detail page hits cache.
export function useFeaturedGamesQuery(slugs: readonly string[]) {
  return useQueries({
    queries: slugs.map((slug) => ({
      queryKey: ['game', slug],
      queryFn: () => getGame(slug),
      staleTime: 5 * 60 * 1000,
    })),
  });
}

export function useGameDetailQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['game', slug],
    queryFn: () => getGame(slug as string),
    enabled: Boolean(slug),
  });
}

export function useSimilarGamesQuery(slug: string | undefined) {
  return useQuery({
    queryKey: ['game', slug, 'similar'],
    queryFn: () => getSimilarGames(slug as string),
    enabled: Boolean(slug),
  });
}

export function useGameLookupQuery(title: string) {
  return useQuery({
    queryKey: ['games', 'lookup', title],
    queryFn: () => lookupGames(title),
    enabled: title.trim().length >= 2,
  });
}

export function useIngestGameMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itadId: string) => ingestGameByItadId(itadId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['games'] });
    },
  });
}

export function useSetLudexPriceMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (price: number) => setLudexPrice(slug, price),
    // Awaiting the refetch keeps the mutation pending until the new price is in
    // hand, so the row's Save button goes straight from "Salvando" to gone
    // instead of flashing back to "Salvar". The listing matters as much as the
    // detail here: the admin pricing table reads the Ludex price off the list.
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['game', slug] }),
        queryClient.invalidateQueries({ queryKey: ['games'] }),
      ]);
    },
  });
}

export function useRemoveLudexPriceMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => removeLudexPrice(slug),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['game', slug] }),
        queryClient.invalidateQueries({ queryKey: ['games'] }),
      ]);
    },
  });
}
