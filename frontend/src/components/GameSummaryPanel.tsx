import { formatPlayerCount } from '../lib/ratings';
import type { GameDetail } from '../types/game';

interface GameSummaryPanelProps {
  game: GameDetail;
}

export function GameSummaryPanel({ game }: GameSummaryPanelProps) {
  const facts = [
    game.developer ? { label: 'Desenvolvedora', value: game.developer } : null,
    game.publisher ? { label: 'Publicadora', value: game.publisher } : null,
    game.earlyAccess !== null ? { label: 'Acesso antecipado', value: game.earlyAccess ? 'Sim' : 'Não' } : null,
    game.achievements !== null ? { label: 'Conquistas', value: game.achievements ? 'Sim' : 'Não' } : null,
    game.tradingCards !== null ? { label: 'Cartões colecionáveis', value: game.tradingCards ? 'Sim' : 'Não' } : null,
  ].filter((fact) => fact !== null);

  const hasPlayers = game.players !== null && (game.players.recent !== null || game.players.peak !== null);

  if (facts.length === 0 && !hasPlayers && game.tags.length === 0) {
    return null;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {facts.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="contents">
              <dt className="text-neutral-500">{fact.label}</dt>
              <dd className="text-neutral-200">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {hasPlayers && game.players && (
        <div className="flex gap-6">
          {game.players.recent !== null && (
            <div>
              <div className="text-xl font-semibold text-neutral-100">
                {formatPlayerCount(game.players.recent)}
              </div>
              <div className="text-xs text-neutral-500">jogando agora</div>
            </div>
          )}
          {game.players.peak !== null && (
            <div>
              <div className="text-xl font-semibold text-neutral-100">{formatPlayerCount(game.players.peak)}</div>
              <div className="text-xs text-neutral-500">pico de jogadores</div>
            </div>
          )}
        </div>
      )}

      {game.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 sm:col-span-2">
          {game.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-neutral-800 px-2.5 py-1 text-xs text-neutral-300">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
