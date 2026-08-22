import { EmptyState } from '../components/EmptyState';

export function FavoritesPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Favoritos</h1>
        <p className="mt-1 text-sm text-neutral-500">Os jogos que você marcou para acompanhar de preço.</p>
      </div>

      {/* The wishlist entity and repository exist in the backend, but no endpoint
          exposes them yet, so there is nothing to fetch here so far. */}
      <EmptyState message="Você ainda não favoritou nenhum jogo." />
    </div>
  );
}
