import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addFavorite, listFavorites, removeFavorite } from '../api/favorites';
import { useAuth } from './useAuth';
import type { ApiResponse, GameSummary } from '../types/game';

/**
 * The cache key carries the user id: logging out does not clear the query
 * cache, so a shared key would leave the previous account's hearts filled in
 * for whoever signs in next.
 */
function favoritesKey(userId: string | undefined) {
  return ['favorites', userId] as const;
}

export function useFavoritesQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: favoritesKey(user?.id),
    queryFn: () => listFavorites(),
    enabled: Boolean(user),
  });
}

/** Slugs of the user's favourites — what each heart button reads its state from. */
export function useFavoriteSlugs(): Set<string> {
  const { data } = useFavoritesQuery();
  return useMemo(() => new Set((data?.data ?? []).map((game) => game.slug)), [data]);
}

export interface ToggleFavoriteVariables {
  slug: string;
  /** The state being moved to: true favourites the game, false unfavourites it. */
  next: boolean;
}

export function useToggleFavoriteMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ slug, next }: ToggleFavoriteVariables) =>
      next ? addFavorite(slug) : removeFavorite(slug),
    // Both endpoints return the updated list, so the cache is written from the
    // response — no follow-up refetch, and the favourites page is correct the
    // moment a heart anywhere else in the app is clicked.
    onSuccess: (response: ApiResponse<GameSummary[]>) => {
      queryClient.setQueryData(favoritesKey(user?.id), response);
    },
  });
}
