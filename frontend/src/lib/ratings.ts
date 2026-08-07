const RATING_BADGE_CLASSES: { match: RegExp; className: string }[] = [
  { match: /steam/i, className: 'bg-sky-500/15 text-sky-300' },
  { match: /opencritic/i, className: 'bg-teal-500/15 text-teal-300' },
  { match: /metascore|metacritic critic/i, className: 'bg-amber-500/15 text-amber-300' },
  { match: /metacritic user/i, className: 'bg-orange-500/15 text-orange-300' },
];

const DEFAULT_RATING_BADGE_CLASS = 'bg-neutral-500/15 text-neutral-300';

export function ratingBadgeClass(source: string): string {
  return RATING_BADGE_CLASSES.find((entry) => entry.match.test(source))?.className ?? DEFAULT_RATING_BADGE_CLASS;
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function formatPlayerCount(count: number): string {
  return new Intl.NumberFormat('pt-BR').format(count);
}
