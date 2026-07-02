import { useState } from 'react';
import GoodCard from '../components/GoodCard';
import SheriffActionsReminder from '../components/SheriffActionsReminder';
import type { Good, Match, Player, RoomSettings } from '../../../shared/game/types.js';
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
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [declaredGoodId, setDeclaredGoodId] = useState(legalGoods[0].id);
  const [bribeGold, setBribeGold] = useState(0);
  const [bribeGoodIds, setBribeGoodIds] = useState<string[]>([]);
  const [bribeBagPromiseIds, setBribeBagPromiseIds] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const toggle = (uniqueIndex: number, good: Good) => {
    const key = `${good.id}-${uniqueIndex}`;
    setSelectedIds((current) => (current.includes(key) ? current.filter((id) => id !== key) : [...current, key]));
  };

  const isSelected = (uniqueIndex: number, good: Good) => selectedIds.includes(`${good.id}-${uniqueIndex}`);

  const selectedGoodIds = () =>
    selectedIds.map((key) => key.slice(0, key.lastIndexOf('-')));

  const toggleBribeGood = (uniqueIndex: number, good: Good) => {
    const key = `${good.id}-${uniqueIndex}`;
    setBribeGoodIds((current) => (current.includes(key) ? current.filter((id) => id !== key) : [...current, key]));
  };

  const isBribeGoodSelected = (uniqueIndex: number, good: Good) => bribeGoodIds.includes(`${good.id}-${uniqueIndex}`);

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
    setSelectedIds([]);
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
            selected={isBribeGoodSelected(index, good)}
            onClick={() => toggleBribeGood(index, good)}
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
          <GoodCard key={good.id} good={good} selected={bribeBagPromiseIds.includes(good.id)} onClick={() => toggleBagPromise(good.id)} />
        ))}
      </div>
    </div>
  );

  if (match.phase === 'transaction') {
    if (player.isReady) {
      return <p>Você trocou suas cartas. Aguardando os outros comerciantes...</p>;
    }
    return (
      <section className="panel-ornate">
        <h2>Transação</h2>
        <p>Descarte até 5 cartas da mão e compre novas para tentar montar um bom conjunto de mercadorias.</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {player.hand.map((good, index) => (
            <GoodCard key={`${good.id}-${index}`} good={good} selected={isSelected(index, good)} onClick={() => toggle(index, good)} />
          ))}
        </div>
        <button
          type="button"
          disabled={selectedIds.length > 5}
          onClick={() => post('/transaction', { playerId, discardGoodIds: selectedGoodIds() })}
        >
          Confirmar Transação ({selectedIds.length} descartadas)
        </button>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </section>
    );
  }

  if (match.phase === 'loading') {
    if (player.isReady) {
      return <p>Sua bolsa está fechada. Aguardando os outros comerciantes...</p>;
    }
    return (
      <section className="panel-ornate">
        <h2>Carregamento</h2>
        <p>Escolha de 1 a 5 mercadorias da mão para colocar em sua bolsa.</p>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {player.hand.map((good, index) => (
            <GoodCard key={`${good.id}-${index}`} good={good} selected={isSelected(index, good)} onClick={() => toggle(index, good)} />
          ))}
        </div>
        <button
          type="button"
          disabled={selectedIds.length < 1 || selectedIds.length > 5}
          onClick={() => post('/bag', { playerId, goodIds: selectedGoodIds() })}
        >
          Fechar bolsa ({selectedIds.length}/5)
        </button>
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
        <p>
          Sua bolsa tem <strong>{player.bag.length}</strong> mercadoria(s). Anuncie ao Xerife 1 tipo de mercadoria
          legal — pode ser verdade ou mentira, mas a quantidade deve ser exata.
        </p>
        <label>
          Tipo declarado
          <select value={declaredGoodId} onChange={(event) => setDeclaredGoodId(event.target.value)}>
            {legalGoods.map((good) => (
              <option key={good.id} value={good.id}>
                {good.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Suborno em ouro (opcional, oferecido antecipadamente ao Xerife)
          <input type="number" min={0} max={player.coins} value={bribeGold} onChange={(event) => setBribeGold(Number(event.target.value))} />
        </label>
        <BribeGoodsPicker />
        <BribeBagPromisePicker />
        <SheriffActionsReminder isSixPlayerVariant={match.isSixPlayerVariant} />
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
          <SheriffActionsReminder isSixPlayerVariant={match.isSixPlayerVariant} />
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
        <SheriffActionsReminder isSixPlayerVariant={match.isSixPlayerVariant} />
        <button type="button" onClick={() => post('/bribe', { playerId, bribe: buildBribe() ?? { gold: 0 } })}>
          Oferecer suborno
        </button>
        {message && <p style={{ color: 'red' }}>{message}</p>}
      </section>
    );
  }

  return (
    <section className="panel-ornate">
      <h2>Fim da Rodada</h2>
      <p>A rodada terminou. Aguardando o anfitrião avançar para a próxima rodada.</p>
    </section>
  );
}

export default MerchantPhasePage;
