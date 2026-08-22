import type { GameDetail } from '../types/game';

interface GameSummaryPanelProps {
  game: GameDetail;
}

const SECTION_TITLE = 'text-[13px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase';

/**
 * Two thin columns under the store table: studio/feature facts on the left, the
 * ITAD tag cloud on the right. Player counts live in RatingsRow.
 */
export function GameSummaryPanel({ game }: GameSummaryPanelProps) {
  const facts = [
    game.developer ? { label: 'Desenvolvedora', value: game.developer } : null,
    game.publisher ? { label: 'Publicadora', value: game.publisher } : null,
    game.earlyAccess !== null ? { label: 'Acesso antecipado', value: game.earlyAccess ? 'Sim' : 'Não' } : null,
    game.achievements !== null ? { label: 'Conquistas', value: game.achievements ? 'Sim' : 'Não' } : null,
    game.tradingCards !== null ? { label: 'Cartões colecionáveis', value: game.tradingCards ? 'Sim' : 'Não' } : null,
  ].filter((fact) => fact !== null);

  if (facts.length === 0 && game.tags.length === 0) {
    return null;
  }

  return (
    <section className="mt-12 grid gap-10 md:grid-cols-2">
      {facts.length > 0 && (
        <div>
          <h3 className={SECTION_TITLE}>Ficha técnica</h3>
          <dl className="mt-3.5 flex flex-col">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                className={`flex items-center justify-between gap-4 py-2.5 ${
                  index < facts.length - 1 ? 'border-b border-neutral-100' : ''
                }`}
              >
                <dt className="text-[13.5px] text-neutral-500">{fact.label}</dt>
                <dd className="text-right text-[13.5px] font-semibold text-neutral-900">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {game.tags.length > 0 && (
        <div>
          <h3 className={SECTION_TITLE}>Tags</h3>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {game.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-neutral-100 px-3.5 py-1.5 text-[12.5px] text-neutral-600">
                {tag}
              </span>
            ))}
          </div>

        </div>
      )}
    </section>
  );
}
