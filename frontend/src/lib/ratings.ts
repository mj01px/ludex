const RATING_BADGE_CLASSES: { match: RegExp; className: string }[] = [
  { match: /steam/i, className: 'bg-sky-100 text-sky-700' },
  { match: /opencritic/i, className: 'bg-teal-100 text-teal-700' },
  { match: /metascore|metacritic critic/i, className: 'bg-amber-100 text-amber-700' },
  { match: /metacritic user/i, className: 'bg-orange-100 text-orange-700' },
];

const DEFAULT_RATING_BADGE_CLASS = 'bg-neutral-200 text-neutral-700';

export function ratingBadgeClass(source: string): string {
  return RATING_BADGE_CLASSES.find((entry) => entry.match.test(source))?.className ?? DEFAULT_RATING_BADGE_CLASS;
}

// ITAD labels the user-vote score "Metacritic User Score", which is long enough
// to wrap in the score strip. "Metascore" is already the critic side, so the
// shorter "Metacritic" reads unambiguously next to it.
const RATING_LABELS: { match: RegExp; label: string }[] = [
  { match: /metacritic user/i, label: 'Metacritic' },
];

export function ratingLabel(source: string): string {
  return RATING_LABELS.find((entry) => entry.match.test(source))?.label ?? source;
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(1);
}

export function formatPlayerCount(count: number): string {
  return new Intl.NumberFormat('pt-BR').format(count);
}
