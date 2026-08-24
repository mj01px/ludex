import { api } from '../lib/api';
import type { ApiResponse, GameSummary } from '../types/game';

/**
 * Every route is scoped to the signed-in user server-side — there is no user id
 * to pass. All three answer with the user's whole favourites list, so the
 * caller can write the cache straight from the response.
 */
export function listFavorites(): Promise<ApiResponse<GameSummary[]>> {
  return api.get<ApiResponse<GameSummary[]>>('/api/v1/favorites');
}

export function addFavorite(slug: string): Promise<ApiResponse<GameSummary[]>> {
  return api.put<ApiResponse<GameSummary[]>>(`/api/v1/favorites/${encodeURIComponent(slug)}`);
}

export function removeFavorite(slug: string): Promise<ApiResponse<GameSummary[]>> {
  return api.delete<ApiResponse<GameSummary[]>>(`/api/v1/favorites/${encodeURIComponent(slug)}`);
}
