export type Store = 'STEAM' | 'EPIC' | 'NUUVEM' | 'GOG' | 'LUDEX';

export interface Price {
  store: Store;
  price: number;
  currency: string;
}

export interface GameSummary {
  id: string;
  slug: string;
  name: string;
  coverUrl: string | null;
  genres: string[];
  platforms: string[];
  lowestPrice: Price | null;
}

export interface StoreListing {
  store: Store;
  price: number | null;
  currency: string;
  externalUrl: string | null;
  capturedAt: string;
}

export interface PlayerStats {
  recent: number | null;
  day: number | null;
  week: number | null;
  peak: number | null;
}

export interface Rating {
  source: string;
  score: number | null;
  count: number | null;
  url: string | null;
}

export interface GameDetail {
  id: string;
  slug: string;
  name: string;
  coverUrl: string | null;
  releaseDate: string | null;
  genres: string[];
  platforms: string[];
  storeListings: StoreListing[];
  tags: string[];
  developer: string | null;
  publisher: string | null;
  earlyAccess: boolean | null;
  achievements: boolean | null;
  tradingCards: boolean | null;
  players: PlayerStats | null;
  ratings: Rating[];
  itadUrl: string | null;
}

export interface GameRecommendation {
  id: string;
  slug: string;
  name: string;
  coverUrl: string | null;
  lowestPrice: Price | null;
}

export interface GameLookupResult {
  itadId: string;
  title: string;
  coverUrl: string | null;
  alreadyInCatalog: boolean;
}

export interface PageMeta {
  page: number;
  perPage: number;
  total: number;
  hasMore: boolean;
}

export interface PagedResponse<T> {
  data: T[];
  meta: PageMeta;
  requestId: string;
}

export interface ApiResponse<T> {
  data: T;
  requestId: string;
}

export interface ApiErrorDetail {
  field: string;
  issue: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details: ApiErrorDetail[];
}
