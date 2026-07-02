import GoodCard from './GoodCard';
import type { Player } from '../../../shared/game/types.js';
import { findGoodById } from '../../../shared/game/rules.ts';

interface Props {
  merchant: Player;
  onDecide: (decision: 'inspect' | 'letPass', acceptBribe: boolean) => void;
}

function InspectionControls({ merchant, onDecide }: Props) {
  const declaredGood = merchant.declaration ? findGoodById(merchant.declaration.declaredGoodId) : undefined;
  const hasBribe = Boolean(merchant.bribe?.gold || merchant.bribe?.goodIds?.length || merchant.bribe?.bagPromiseGoodIds?.length);

  return (
    <div className="panel-ornate">
      <h3 style={merchant.color ? { color: merchant.color } : undefined}>
        {merchant.name}
        {merchant.isBot && ' (Bot)'}
      </h3>
      <p>
        Declarou <strong>{merchant.declaration?.quantity}</strong> unidade(s) de{' '}
        <strong>{declaredGood?.name ?? '—'}</strong>.
      </p>
      {hasBribe ? (
        <div>
          <p>Suborno oferecido:</p>
          {merchant.bribe?.gold ? <p className="gold-badge">{merchant.bribe.gold} moedas</p> : null}
          {merchant.bribe?.goodIds?.length ? (
            <div>
              <p className="badge-confirmed">Itens da Barraca (confirmados)</p>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {merchant.bribe.goodIds.map((goodId, index) => {
                  const good = findGoodById(goodId);
                  return good ? <GoodCard key={`stall-${goodId}-${index}`} good={good} /> : null;
                })}
              </div>
            </div>
          ) : null}
          {merchant.bribe?.bagPromiseGoodIds?.length ? (
            <div>
              <p className="badge-promise">Itens da Bolsa — promessa (pode ser blefe)</p>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {merchant.bribe.bagPromiseGoodIds.map((goodId, index) => {
                  const good = findGoodById(goodId);
                  return good ? <GoodCard key={`bag-${goodId}-${index}`} good={good} /> : null;
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <p>Nenhum suborno oferecido.</p>
      )}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="button" onClick={() => onDecide('inspect', false)}>
          Inspecionar bolsa
        </button>
        <button type="button" onClick={() => onDecide('letPass', false)}>
          Deixar passar
        </button>
        {hasBribe ? (
          <button type="button" onClick={() => onDecide('letPass', true)}>
            Aceitar suborno e deixar passar
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default InspectionControls;
