import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getGame,
  getSimilarGames,
  ingestGameByItadId,
  listGames,
  lookupGames,
  type ListGamesParams,
} from '../api/games';

export function useGamesQuery(params: ListGamesParams) {
  return useQuery({
    queryKey: ['games', params],
    queryFn: () => listGames(params),
    placeholderData: keepPreviousData,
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
