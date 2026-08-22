import { api } from '../lib/api';
import type {
  ApiResponse,
  GameDetail,
  GameLookupResult,
  GameRecommendation,
  GameSummary,
  PagedResponse,
} from '../types/game';

export type GameSort = 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc' | 'recent';

export interface ListGamesParams {
  search?: string;
  genre?: string;
  sort?: GameSort;
  page?: number;
  perPage?: number;
}

export function listGames(params: ListGamesParams = {}): Promise<PagedResponse<GameSummary>> {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.genre) query.set('genre', params.genre);
  if (params.sort) query.set('sort', params.sort);
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.perPage !== undefined) query.set('perPage', String(params.perPage));

  const qs = query.toString();
  return api.get<PagedResponse<GameSummary>>(`/api/v1/games${qs ? `?${qs}` : ''}`);
}

export function listGenres(): Promise<ApiResponse<string[]>> {
  return api.get<ApiResponse<string[]>>('/api/v1/games/genres');
}

export function getGame(slug: string): Promise<ApiResponse<GameDetail>> {
  return api.get<ApiResponse<GameDetail>>(`/api/v1/games/${encodeURIComponent(slug)}`);
}

export function getSimilarGames(slug: string): Promise<ApiResponse<GameRecommendation[]>> {
  return api.get<ApiResponse<GameRecommendation[]>>(`/api/v1/games/${encodeURIComponent(slug)}/similar`);
}

export function lookupGames(title: string, limit = 15): Promise<ApiResponse<GameLookupResult[]>> {
  const query = new URLSearchParams({ title, limit: String(limit) });
  return api.get<ApiResponse<GameLookupResult[]>>(`/api/v1/games/lookup?${query.toString()}`);
}

export function ingestGameByItadId(itadId: string): Promise<ApiResponse<GameDetail>> {
  return api.post<ApiResponse<GameDetail>>('/api/v1/games', { itadId });
}

export function setLudexPrice(slug: string, price: number, currency = 'BRL'): Promise<ApiResponse<GameDetail>> {
  return api.put<ApiResponse<GameDetail>>(`/api/v1/games/${encodeURIComponent(slug)}/ludex-price`, {
    price,
    currency,
  });
}

export function removeLudexPrice(slug: string): Promise<ApiResponse<GameDetail>> {
  return api.delete<ApiResponse<GameDetail>>(`/api/v1/games/${encodeURIComponent(slug)}/ludex-price`);
}
