import type { ReactNode } from 'react';
import Bolsa from './Bolsa';
import { PLAYER_COLOR_PALETTE } from '../../../../shared/game/rules.ts';

const LUGARES = 6;

// Fundo comum de tudo que acontece antes de sentar: a mesa vista de cima, com seis bolsas em volta.
function MesaDeEntrada({ children }: { children: ReactNode }) {
  return (
    <div className="inicio">
      <div className="inicio__mesa">
        <div className="inicio__bolsas" aria-hidden="true">
          {PLAYER_COLOR_PALETTE.slice(0, LUGARES).map((cor, indice) => (
            <span key={cor} className={`inicio__bolsa inicio__bolsa--${indice + 1}`}>
              <Bolsa cor={cor} abertos={indice === 4 ? 2 : 0} />
            </span>
          ))}
        </div>
        <section className="inicio__tapete">{children}</section>
      </div>
    </div>
  );
}

export default MesaDeEntrada;
