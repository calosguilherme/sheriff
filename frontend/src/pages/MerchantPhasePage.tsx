import { useState } from 'react';
import GoodCard from '../components/GoodCard';
import BagIcon from '../components/BagIcon';
import GoodIcon from '../components/goodIcons';
import CardPlacementBoard from '../components/CardPlacementBoard';
import type { Match, Player, RoomSettings } from '../../../shared/game/types.js';
import { allGoods, allGoodsIncludingRoyal, legalGoods } from '../../../shared/game/rules.ts';

interface Props {
  roomId: string;
  playerId: string;
  match: Match;
  player: Player;
  settings: RoomSettings;
  onAction: () => void;
}

function MerchantPhasePage({ roomId, playerId, match, player, settings, onAction }: Props) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [declaredGoodId, setDeclaredGoodId] = useState(legalGoods[0].id);
  const [bribeGold, setBribeGold] = useState(0);
  const [bribeGoodIds, setBribeGoodIds] = useState<string[]>([]);
  const [bribeBagPromiseIds, setBribeBagPromiseIds] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [ownBagHovered, setOwnBagHovered] = useState(false);
  const [bribeExpanded, setBribeExpanded] = useState(false);

  const placedGoodIds = () => selectedIndices.map((index) => player.hand[index].id);

  const toggleBribeGood = (uniqueIndex: number, goodId: string) => {
    const key = `${goodId}-${uniqueIndex}`;
    setBribeGoodIds((current) => (current.includes(key) ? current.filter((id) => id !== key) : [...current, key]));
  };

  const isBribeGoodSelected = (uniqueIndex: number, goodId: string) => bribeGoodIds.includes(`${goodId}-${uniqueIndex}`);

  const selectedBribeGoodIds = () => bribeGoodIds.map((key) => key.slice(0, key.lastIndexOf('-')));

  const toggleBagPromise = (goodId: string) =>
    setBribeBagPromiseIds((current) => (current.includes(goodId) ? current.filter((id) => id !== goodId) : [...current, goodId]));

  const buildBribe = () => {
    const goodIds = selectedBribeGoodIds();
    const bagPromiseGoodIds = bribeBagPromiseIds;
    if (bribeGold <= 0 && goodIds.length === 0 && bagPromiseGoodIds.length === 0) return undefined;
    return {
      gold: bribeGold > 0 ? bribeGold : undefined,
      goodIds: goodIds.length > 0 ? goodIds : undefined,
      bagPromiseGoodIds: bagPromiseGoodIds.length > 0 ? bagPromiseGoodIds : undefined,
    };
  };

  const post = async (path: string, body: Record<string, unknown>) => {
    setMessage('');
    const response = await fetch(`/api/rooms/${roomId}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const data = await response.json();
      setMessage(data.error ?? 'Erro ao processar ação');
      return false;
    }
    setSelectedIndices([]);
    setBribeGoodIds([]);
    setBribeBagPromiseIds([]);
    onAction();
    return true;
  };

  const BribeGoodsPicker = () => (
    <div>
      <p>Ou ofereça mercadorias da sua barraca como parte do suborno:</p>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {player.stall.map((good, index) => (
          <GoodCard
            key={`${good.id}-${index}`}
            good={good}
            selected={isBribeGoodSelected(index, good.id)}
            onClick={() => toggleBribeGood(index, good.id)}
          />
        ))}
        {player.stall.length === 0 && <small>Sua barraca ainda está vazia.</small>}
      </div>
    </div>
  );

  const bribeCatalog = settings.royalGoodsEnabled ? allGoodsIncludingRoyal : allGoods;

  const BribeBagPromisePicker = () => (
    <div>
      <p>Ou prometa mercadorias da sua bolsa fechada (o Xerife não pode conferir — pode ser um blefe):</p>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
        {bribeCatalog.map((good) => (
          <div key={good.id} className="good-card-scale-80">
            <GoodCard good={good} selected={bribeBagPromiseIds.includes(good.id)} onClick={() => toggleBagPromise(good.id)} />
          </div>
        ))}
      </div>
    </div>
  );

  const DeclaredGoodPicker = () => (
    <div className="good-icon-picker">
      {legalGoods.map((good) => (
        <button
          key={good.id}
          type="button"
          className={`good-icon-picker__button${declaredGoodId === good.id ? ' good-icon-picker__button--selected' : ''}`}
          onClick={() => setDeclaredGoodId(good.id)}
          title={good.name}
        >
          <span className="good-icon-picker__icon">
            <GoodIcon goodId={good.id} />
          </span>
          <span className="good-icon-picker__label">{good.name}</span>
        </button>
      ))}
    </div>
  );

  if (match.phase === 'transaction') {
    if (player.isReady) {
      return <p>Você trocou suas cartas. Aguardando os outros comerciantes...</p>;
    }
    return (
      <section className="panel-ornate">
        <h2>🗑️ Descarte de Cartas</h2>
        <p>Arraste (ou clique) até 5 cartas para a lixeira para descartá-las e comprar novas.</p>
        <CardPlacementBoard
          hand={player.hand}
          placedIndices={selectedIndices}
          onPlacedIndicesChange={setSelectedIndices}
          destination="trash"
          maxCount={5}
          handTitle="SUA MÃO"
          zoneEmptyText="A lixeira está vazia. Arraste ou clique nas cartas que deseja descartar."
          zoneLabel={(count) => `${count} DESCARTADAS`}
        />
        <div className="card-placement-board__confirm">
          <button
            type="button"
            disabled={selectedIndices.length > 5}
            onClick={() => post('/transaction', { playerId, discardGoodIds: placedGoodIds() })}
          >
            Confirmar Descarte ({selectedIndices.length} cartas)
          </button>
        </div>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </section>
    );
  }

  if (match.phase === 'loading') {
    if (player.isReady) {
      return (
        <section className="panel-ornate" style={{ textAlign: 'center' }}>
          <p>Sua bolsa está fechada. Aguardando os outros comerciantes...</p>
          <div className="merchant-own-bag">
            <div
              className="declaration-circle__bag"
              onMouseEnter={() => setOwnBagHovered(true)}
              onMouseLeave={() => setOwnBagHovered(false)}
            >
              <BagIcon color={player.color ?? '#a9835a'} size={64} />
              {ownBagHovered && player.bag.length > 0 && (
                <div className="declaration-circle__bag-peek">
                  {player.bag.map((good, index) => (
                    <GoodCard key={`${good.id}-${index}`} good={good} small />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      );
    }
    return (
      <section className="panel-ornate">
        <h2>🎒 Carregamento da Bolsa</h2>
        <p>Arraste (ou clique) de 1 a 5 mercadorias da mão para a bolsa. Cartas na bolsa ficam viradas para baixo.</p>
        <CardPlacementBoard
          hand={player.hand}
          placedIndices={selectedIndices}
          onPlacedIndicesChange={setSelectedIndices}
          destination="bag"
          maxCount={5}
          handTitle="SUA MÃO"
          zoneEmptyText="A bolsa está vazia — carregue até 5 mercadorias (viradas para baixo)."
          zoneLabel={(count) => `${count} / 5 NA BOLSA`}
          zoneColor={player.color}
          revealOnHover
        />
        <div className="card-placement-board__confirm">
          <button
            type="button"
            disabled={selectedIndices.length < 1 || selectedIndices.length > 5}
            onClick={() => post('/bag', { playerId, goodIds: placedGoodIds() })}
          >
            Fechar bolsa ({selectedIndices.length}/5)
          </button>
        </div>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </section>
    );
  }

  if (match.phase === 'declaration') {
    if (player.isReady) {
      return <p>Declaração enviada. Aguardando os outros comerciantes...</p>;
    }
    return (
      <section className="panel-ornate">
        <h2>Declaração</h2>
        <div className="declaration-panel__section">
          <p>
            Sua bolsa tem <strong>{player.bag.length}</strong> mercadoria(s). Anuncie ao Xerife 1 tipo de mercadoria
            legal — pode ser verdade ou mentira, mas a quantidade deve ser exata.
          </p>
          <DeclaredGoodPicker />
        </div>

        <hr className="declaration-panel__divider" />

        <div className="declaration-panel__section">
          <button
            type="button"
            className="declaration-panel__bribe-toggle"
            aria-expanded={bribeExpanded}
            onClick={() => setBribeExpanded((expanded) => !expanded)}
          >
            {bribeExpanded ? '▾' : '▸'} Antecipar suborno
          </button>
          {bribeExpanded && (
            <div className="declaration-panel__bribe-content">
              <label>
                Suborno em ouro (opcional, oferecido antecipadamente ao Xerife)
                <input
                  type="number"
                  min={0}
                  max={player.coins}
                  value={bribeGold}
                  onChange={(event) => setBribeGold(Number(event.target.value))}
                />
              </label>
              <BribeGoodsPicker />
              <BribeBagPromisePicker />
            </div>
          )}
        </div>

        <div className="phase-confirm-button">
          <button
            type="button"
            onClick={() =>
              post('/declaration', {
                playerId,
                declaration: { quantity: player.bag.length, declaredGoodId },
                bribe: buildBribe(),
              })
            }
          >
            {`Declarar "${player.bag.length} ${legalGoods.find((g) => g.id === declaredGoodId)?.name}"`}
          </button>
        </div>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </section>
    );
  }

  if (match.phase === 'inspection') {
    if (player.isReady) {
      return (
        <section className="panel-ornate">
          <h2>Fiscalização</h2>
          <p>Sua bolsa já foi avaliada pelo Xerife. Aguardando os demais comerciantes.</p>
        </section>
      );
    }
    return (
      <section className="panel-ornate">
        <h2>Fiscalização</h2>
        <p>O Xerife está decidindo se inspeciona sua bolsa. Você pode oferecer ou atualizar um suborno em ouro.</p>
        <label>
          Suborno em ouro
          <input type="number" min={0} max={player.coins} value={bribeGold} onChange={(event) => setBribeGold(Number(event.target.value))} />
        </label>
        <BribeGoodsPicker />
        <BribeBagPromisePicker />
        <div className="phase-confirm-button">
          <button type="button" onClick={() => post('/bribe', { playerId, bribe: buildBribe() ?? { gold: 0 } })}>
            Oferecer suborno
          </button>
        </div>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </section>
    );
  }

  return null;
}

export default MerchantPhasePage;
