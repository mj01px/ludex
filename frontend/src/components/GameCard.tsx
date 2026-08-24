import { Link } from 'react-router-dom';
import { FavoriteButton } from './FavoriteButton';
import { formatPrice } from '../lib/format';
import { STORE_META } from '../lib/store';
import type { GameSummary } from '../types/game';

interface GameCardProps {
  game: GameSummary;
}

/**
 * Poster-style catalog card, matching the landing hero cards: full-bleed cover
 * art, a dark bottom scrim, the lowest price as a cyan pill, and the genre +
 * title anchored at the bottom. Lifts on hover like the landing's step cards.
 *
 * The link is a child rather than the wrapper so the favourite heart can sit on
 * top of it — a button nested inside an anchor is invalid HTML, and clicking it
 * would navigate.
 */
export function GameCard({ game }: GameCardProps) {
  const lowest = game.lowestPrice;

  return (
    <div className="group relative aspect-[2/3] overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-700 to-neutral-950 shadow-[0_12px_36px_rgba(0,0,0,.12)] ring-1 ring-black/5 transition duration-300 will-change-transform hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,.22)]">
      <Link to={`/jogos/${game.slug}`} className="absolute inset-0 block">
        {game.coverUrl && (
          <img
            src={game.coverUrl}
            alt={game.name}
            loading="lazy"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}

        {/* Bottom scrim so the title stays legible over any cover art. */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

        {/* Lowest price — cyan pill, same accent as the landing hero. */}
        {lowest ? (
          <span className="absolute top-3 right-3 rounded-full bg-[#00E8F5] px-2.5 py-0.5 text-[11px] font-extrabold text-neutral-900 shadow-sm">
            {formatPrice(lowest.price, lowest.currency)}
          </span>
        ) : (
          <span className="absolute top-3 right-3 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white/80 backdrop-blur-sm">
            sem preço
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4">
          <p className="text-[10px] font-semibold tracking-widest text-white/70 uppercase">
            {game.genres[0] ?? 'Jogo'}
          </p>
          <h3 className="line-clamp-2 text-[15px] leading-tight font-extrabold text-white">{game.name}</h3>
          {lowest && (
            <span className="mt-0.5 w-fit rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/90 backdrop-blur-sm">
              {STORE_META[lowest.store].label}
            </span>
          )}
        </div>
      </Link>

      <FavoriteButton slug={game.slug} className="absolute top-3 left-3 z-10" />
    </div>
  );
}
