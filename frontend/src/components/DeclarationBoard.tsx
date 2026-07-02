import type { Player } from '../../../shared/game/types.js';
import { findGoodById } from '../../../shared/game/rules.ts';

interface Props {
  players: Player[];
}

function DeclarationBoard({ players }: Props) {
  const declared = players.filter((player) => player.role === 'merchant' && player.declaration);

  return (
    <section className="panel-ornate">
      <h3>Declarações</h3>
      {declared.length === 0 && <p>Ainda ninguém declarou nesta rodada.</p>}
      <ul>
        {declared.map((player) => {
          const good = findGoodById(player.declaration!.declaredGoodId);
          return (
            <li key={player.id}>
              {player.name}
              {player.isBot && ' (Bot)'}: {player.declaration!.quantity} × {good?.name ?? '—'}
              {player.bribe?.gold ? <span className="gold-badge"> (suborno: {player.bribe.gold})</span> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default DeclarationBoard;
