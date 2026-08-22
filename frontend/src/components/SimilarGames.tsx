import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/format';
import type { GameRecommendation } from '../types/game';

interface SimilarGamesProps {
  games: GameRecommendation[];
}

/**
 * Recommendation grid using the catalog's poster treatment, so a game card looks
 * the same wherever it shows up. GameCard itself needs a GameSummary (genres,
 * platforms) that this endpoint doesn't return, hence the trimmed copy.
 */
export function SimilarGames({ games }: SimilarGamesProps) {
  if (games.length === 0) {
    return null;
  }

  return (
    <section className="mt-12">
      <h3 className="text-[13px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase">Jogos parecidos</h3>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {games.map((game) => (
          <Link
            key={game.id}
            to={`/jogos/${game.slug}`}
            className="group relative block aspect-[2/3] overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-700 to-neutral-950 shadow-[0_12px_36px_rgba(0,0,0,.12)] ring-1 ring-black/5 transition duration-300 will-change-transform hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,.22)]"
          >
            {game.coverUrl && (
              <img
                src={game.coverUrl}
                alt={game.name}
                loading="lazy"
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            )}

            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

            {game.lowestPrice && (
              <span className="absolute top-3 right-3 rounded-full bg-[#00E8F5] px-2.5 py-0.5 text-[11px] font-extrabold text-neutral-900 shadow-sm">
                {formatPrice(game.lowestPrice.price, game.lowestPrice.currency)}
              </span>
            )}

            <div className="absolute inset-x-0 bottom-0 p-4">
              <h4 className="line-clamp-2 text-[13px] leading-tight font-extrabold text-white">{game.name}</h4>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
