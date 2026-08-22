import { formatPlayerCount, formatScore, ratingLabel } from '../lib/ratings';
import type { PlayerStats, Rating } from '../types/game';

interface RatingsRowProps {
  ratings: Rating[];
  players?: PlayerStats | null;
}

/**
 * Compact score strip under the game title: review scores, then live player
 * counts after a divider. Deliberately not a full-width band — on this page the
 * price comparison is the subject, and scores are supporting evidence.
 */
export function RatingsRow({ ratings, players }: RatingsRowProps) {
  const scored = ratings.filter((rating) => rating.score !== null);
  const playerCells = [
    players?.recent != null ? { key: 'recent', value: players.recent, caption: 'jogando agora' } : null,
  ].filter((cell) => cell !== null);

  if (scored.length === 0 && playerCells.length === 0) {
    return null;
  }

  return (
    // w-fit keeps the top rule as wide as the scores themselves, instead of
    // stretching across the page now that nothing sits to the right of it.
    <div className="mt-6 flex w-fit max-w-full flex-wrap items-start gap-x-7 gap-y-4 border-t border-neutral-200 pt-5">
      {scored.map((rating) => {
        const body = (
          <>
            <div className="text-[26px] leading-none font-extrabold tracking-[-0.8px] text-neutral-900">
              {formatScore(rating.score as number)}
            </div>
            <div className="mt-1 text-[10px] font-bold tracking-[1.4px] text-neutral-400 uppercase">
              {ratingLabel(rating.source)}
            </div>
          </>
        );

        return rating.url ? (
          <a
            key={rating.source}
            href={rating.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center transition hover:opacity-70"
          >
            {body}
          </a>
        ) : (
          <div key={rating.source} className="text-center">
            {body}
          </div>
        );
      })}

      {scored.length > 0 && playerCells.length > 0 && <div className="hidden w-px self-stretch bg-neutral-200 sm:block" />}

      {playerCells.map((cell) => (
        <div key={cell.key} className="text-center">
          <div className="text-[26px] leading-none font-extrabold tracking-[-0.8px] text-neutral-900">
            {formatPlayerCount(cell.value)}
          </div>
          <div className="mt-1 text-[10px] font-bold tracking-[1.4px] text-neutral-400 uppercase">{cell.caption}</div>
        </div>
      ))}
    </div>
  );
}
