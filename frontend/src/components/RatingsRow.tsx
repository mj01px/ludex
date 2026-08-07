import { formatScore, ratingBadgeClass } from '../lib/ratings';
import type { Rating } from '../types/game';

interface RatingsRowProps {
  ratings: Rating[];
}

export function RatingsRow({ ratings }: RatingsRowProps) {
  const scored = ratings.filter((rating) => rating.score !== null);
  if (scored.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-3">
      {scored.map((rating) => {
        const badge = (
          <>
            <span className="text-lg font-semibold">{formatScore(rating.score as number)}</span>
            <span className="text-[11px] leading-tight opacity-80">{rating.source}</span>
          </>
        );
        const className = `flex flex-col items-center rounded-lg px-4 py-2 ${ratingBadgeClass(rating.source)}`;

        return rating.url ? (
          <a
            key={rating.source}
            href={rating.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${className} transition hover:brightness-110`}
          >
            {badge}
          </a>
        ) : (
          <div key={rating.source} className={className}>
            {badge}
          </div>
        );
      })}
    </div>
  );
}
