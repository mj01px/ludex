import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import type { GameRecommendation } from '../types/game';

interface SimilarGamesProps {
  games: GameRecommendation[];
}

export function SimilarGames({ games }: SimilarGamesProps) {
  if (games.length === 0) {
    return null;
  }

  return (
    <div>
      <h2 className="text-lg font-medium text-neutral-200">Jogos parecidos</h2>
      <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
        {games.map((game) => (
          <Link
            key={game.id}
            to={`/jogos/${game.slug}`}
            className="group w-32 shrink-0 overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-neutral-800 transition hover:ring-neutral-600"
          >
            <div className="aspect-[2/3] w-full overflow-hidden bg-neutral-800">
              {game.coverUrl && (
                <img
                  src={game.coverUrl}
                  alt={game.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <div className="p-2">
              <p className="line-clamp-2 text-xs font-medium text-neutral-200">{game.name}</p>
              {game.lowestPrice && (
                <p className="mt-1 text-xs font-semibold text-emerald-400">
                  {formatPrice(game.lowestPrice.price, game.lowestPrice.currency)}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
