import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import GoodCard from './GoodCard';
import CardBack from './CardBack';
import Icone from './Icone';
import Bolsa from './mesa/Bolsa';
import Fogueira, { estiloNoFogo } from './mesa/Fogueira';
import MesaDaFase, { COR_PADRAO, type ContextoDaMesa } from './mesa/MesaDaFase';
import { tocar } from '../som';
import type { Good, Player } from '../../../shared/game/types.js';

const HOVER_REVEAL_MS = 1000;

const TEXTOS = {
  trash: { vazia: 'Toque numa carta e depois aqui', armada: 'Toque no fogo para jogar a carta.', cheia: 'Toque na carta para tirar do fogo.', contagem: 'no fogo', placa: 'Hora de trocar cartas' },
  bag: { vazia: 'Toque numa carta e depois aqui', armada: 'Toque na bolsa para guardar.', cheia: '', contagem: 'na bolsa', placa: 'Agora sim: encha a bolsa' },
};

// Cartas e destino são clicáveis; Enter e espaço fazem o mesmo que o clique.
const comoBotao = (agir: () => void) => ({
  role: 'button',
  tabIndex: 0,
  onKeyDown: (event: KeyboardEvent) => {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    agir();
  },
});

interface Props {
  mesa: ContextoDaMesa;
  titulo: string;
  regra: string;
  nota: (player: Player) => string;
  // Botão que encerra a fase, ao lado da mão.
  acao: ReactNode;
  hand: Good[];
  placedIndices: number[];
  onPlacedIndicesChange: (next: number[]) => void;
  destination: 'bag' | 'trash';
  maxCount: number;
  zoneColor?: string;
  revealOnHover?: boolean;
  // Troca já pedida: as cartas do fogo estão queimando, ou as novas estão chegando à mão.
  troca?: 'queimando' | 'chegando';
  // Quantas das últimas cartas da mão acabaram de ser compradas.
  novas?: number;
  onQueimou?: () => void;
}

const VOO_MS = 420;

// A mão fica na frente do jogador; o destino das cartas (a bolsa ou o fogo) fica no meio da mesa de todos.
function CardPlacementBoard({
  mesa,
  titulo,
  regra,
  nota,
  acao,
  hand,
  placedIndices,
  onPlacedIndicesChange,
  destination,
  maxCount,
  zoneColor,
  revealOnHover,
  troca,
  novas = 0,
  onQueimou,
}: Props) {
  const [armedIndex, setArmedIndex] = useState<number | null>(null);
  const [zoneArmed, setZoneArmed] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedFrom, setDraggedFrom] = useState<'hand' | 'zone' | null>(null);
  const [isZoneDragOver, setIsZoneDragOver] = useState(false);
  const [isHandDragOver, setIsHandDragOver] = useState(false);
  const [revealedIndex, setRevealedIndex] = useState<number | null>(null);

  const hoverTimerRef = useRef<number | null>(null);
  const revealTimeoutOwnerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);

  // De onde a carta saiu da mão, para ela voar até o fogo em vez de aparecer lá.
  const saidaRef = useRef<{ index: number; de: DOMRect } | null>(null);
  const maoRef = useRef<HTMLDivElement>(null);
  const zonaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const saida = saidaRef.current;
    saidaRef.current = null;
    const carta = saida && zonaRef.current?.querySelector<HTMLElement>(`[data-carta="${saida.index}"]`);
    if (!saida || !carta || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const la = carta.getBoundingClientRect();
    const dx = saida.de.x + saida.de.width / 2 - (la.x + la.width / 2);
    const dy = saida.de.y + saida.de.height / 2 - (la.y + la.height / 2);
    // "translate" e "scale" somam com o giro que a carta já tem no fogo.
    carta.animate([{ translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`, scale: String(saida.de.width / carta.offsetWidth), rotate: '0deg' }, {}], { duration: VOO_MS, easing: 'cubic-bezier(.45,0,.75,.75)' });
  }, [placedIndices]);

  // Em tela baixa a mesa rola: a queima e depois as cartas novas não podem acontecer fora da vista.
  useEffect(() => {
    const palco = troca === 'queimando' ? zonaRef.current : troca === 'chegando' ? maoRef.current : null;
    if (!palco) return;
    const { top, bottom } = palco.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) palco.scrollIntoView({ block: 'center' });
  }, [troca]);

  const clearPendingHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    revealTimeoutOwnerRef.current = null;
  };

  useEffect(() => clearPendingHoverTimer, []);

  useEffect(() => {
    if (revealTimeoutOwnerRef.current !== null && !placedIndices.includes(revealTimeoutOwnerRef.current)) {
      clearPendingHoverTimer();
    }
    if (revealedIndex !== null && !placedIndices.includes(revealedIndex)) {
      setRevealedIndex(null);
    }
  }, [placedIndices, revealedIndex]);

  const placeIndex = (index: number) => {
    if (placedIndices.includes(index) || placedIndices.length >= maxCount || troca) return;
    // Quem arrasta já levou a carta até lá.
    const naMao = destination === 'trash' && draggedFrom === null && maoRef.current?.querySelector(`[data-carta="${index}"]`);
    if (naMao) saidaRef.current = { index, de: naMao.getBoundingClientRect() };
    onPlacedIndicesChange([...placedIndices, index]);
    tocar(destination === 'trash' ? 'fogo' : 'carta');
  };

  const removeFromZone = (index: number) => {
    if (troca) return;
    if (revealTimeoutOwnerRef.current === index) clearPendingHoverTimer();
    if (revealedIndex === index) setRevealedIndex(null);
    onPlacedIndicesChange(placedIndices.filter((i) => i !== index));
    tocar('carta');
  };

  const handleHandCardClick = (index: number) => {
    if (suppressNextClickRef.current || troca) return;
    if (zoneArmed) {
      placeIndex(index);
      setZoneArmed(false);
      return;
    }
    setArmedIndex((current) => (current === index ? null : index));
  };

  const handleZoneClick = () => {
    if (suppressNextClickRef.current || troca) return;
    if (armedIndex !== null) {
      placeIndex(armedIndex);
      setArmedIndex(null);
      return;
    }
    setZoneArmed((current) => !current);
  };

  const handleZoneCardClick = (index: number) => {
    if (suppressNextClickRef.current) return;
    removeFromZone(index);
  };

  const onHandDragStart = (index: number) => (event: DragEvent) => {
    event.dataTransfer.setData('text/plain', 'card');
    event.dataTransfer.effectAllowed = 'move';
    suppressNextClickRef.current = false;
    setDraggedIndex(index);
    setDraggedFrom('hand');
  };

  const onZoneCardDragStart = (index: number) => (event: DragEvent) => {
    event.dataTransfer.setData('text/plain', 'card');
    event.dataTransfer.effectAllowed = 'move';
    suppressNextClickRef.current = false;
    setDraggedIndex(index);
    setDraggedFrom('zone');
  };

  const onDragEndAny = () => {
    setDraggedIndex(null);
    setDraggedFrom(null);
    setIsZoneDragOver(false);
    setIsHandDragOver(false);
    suppressNextClickRef.current = true;
    window.setTimeout(() => {
      suppressNextClickRef.current = false;
    }, 0);
  };

  const handleBagCardMouseEnter = (index: number) => {
    if (!revealOnHover) return;
    clearPendingHoverTimer();
    revealTimeoutOwnerRef.current = index;
    hoverTimerRef.current = window.setTimeout(() => {
      setRevealedIndex(index);
      hoverTimerRef.current = null;
    }, HOVER_REVEAL_MS);
  };

  const handleBagCardMouseLeave = (index: number) => {
    if (!revealOnHover) return;
    if (revealTimeoutOwnerRef.current === index) clearPendingHoverTimer();
    if (revealedIndex === index) setRevealedIndex(null);
  };

  const availableIndices = hand.map((_, index) => index).filter((index) => !placedIndices.includes(index));

  const textos = TEXTOS[destination];
  const armada = armedIndex !== null && placedIndices.length < maxCount;

  const contagem = troca === 'queimando' ? 'Queimando...' : troca === 'chegando' ? 'Viraram cinza.' : `${placedIndices.length} de ${maxCount} ${textos.contagem}`;
  const dica = troca ? '' : armada ? textos.armada : zoneArmed ? 'Agora toque numa carta.' : placedIndices.length === 0 ? <>{textos.vazia}<span className="so-arrastando">, ou arraste</span>.</> : textos.cheia;

  const noDestino = placedIndices.map((index, ordem) => (
    <div
      key={`zone-${index}`}
      data-carta={index}
      className={`card-slot${revealedIndex === index ? ' card-slot--active' : ''}`}
      style={destination === 'trash' ? estiloNoFogo(ordem, placedIndices.length) : undefined}
      draggable={!troca}
      onDragStart={onZoneCardDragStart(index)}
      onDragEnd={onDragEndAny}
      onMouseEnter={() => handleBagCardMouseEnter(index)}
      onMouseLeave={() => handleBagCardMouseLeave(index)}
      onClick={(event) => {
        event.stopPropagation();
        handleZoneCardClick(index);
      }}
    >
      <div className={`card-slot__inner${revealedIndex === index ? ' card-slot__inner--revealed' : ''}`}>
        {destination === 'bag' && !(revealOnHover && revealedIndex === index) ? (
          <CardBack />
        ) : (
          <GoodCard good={hand[index]} small />
        )}
      </div>
    </div>
  ));

  const destino = (
    <>
    <div
      ref={zonaRef}
      className={`mesa__tapete placement-zone placement-zone--${destination}${isZoneDragOver ? ' placement-zone--drag-over' : ''}${
        placedIndices.length === 0 ? ' placement-zone--empty' : ''
      }${!troca && (armada || zoneArmed) ? ' placement-zone--armada' : ''}`}
      {...comoBotao(handleZoneClick)}
      aria-label={destination === 'bag' ? 'Bolsa' : 'Fogueira: cartas para trocar'}
      onDragOver={(event) => {
        if (draggedFrom !== 'hand') return;
        event.preventDefault();
        setIsZoneDragOver(true);
      }}
      onDragLeave={() => setIsZoneDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsZoneDragOver(false);
        if (draggedFrom === 'hand' && draggedIndex !== null) placeIndex(draggedIndex);
      }}
      onClick={handleZoneClick}
    >
      {destination === 'bag' && (
        <span className="placement-zone__bolsa">
          <Bolsa cor={zoneColor ?? COR_PADRAO} abertos={3} />
        </span>
      )}
      <span className="placement-zone__counter" role="status">{contagem}</span>
      {destination === 'trash' && (
        <Fogueira quantas={placedIndices.length} queimando={troca === 'queimando'} onQueimou={() => onQueimou?.()}>
          {noDestino}
        </Fogueira>
      )}
      {dica || destination === 'trash' ? <span className="placement-zone__dica">{dica}</span> : null}
      {destination === 'bag' && placedIndices.length > 0 && <span className="placement-zone__cartas">{noDestino}</span>}
    </div>
    {/* As duas etapas usam a mesma mão e o mesmo gesto: a placa marca a virada de uma para a outra. */}
    <p className={`placa-da-etapa placa-da-etapa--${destination}`}>
      <Icone nome={destination === 'bag' ? 'bolsa' : 'descarte'} />
      {textos.placa}
    </p>
    </>
  );

  return (
    <MesaDaFase mesa={mesa} titulo={titulo} acoes={mesa.room.currentMatch!.actions} nota={nota} tapete={destino} alvoId={destination === 'bag' ? mesa.viewerPlayerId : undefined}>
      <div className={`mao bancada--${destination === 'bag' ? 'bolsa' : 'descarte'}`}>
        <div className="mao__texto">
          <h2>{titulo}</h2>
          <p>{regra}</p>
        </div>
        <div
          ref={maoRef}
          className={`placement-hand-row${troca ? ' placement-hand-row--parada' : ''}${isHandDragOver ? ' placement-hand-row--drag-over' : ''}`}
          style={{ '--cartas': availableIndices.length } as CSSProperties}
          onDragOver={(event) => {
            if (draggedFrom !== 'zone') return;
            event.preventDefault();
            setIsHandDragOver(true);
          }}
          onDragLeave={() => setIsHandDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsHandDragOver(false);
            if (draggedFrom === 'zone' && draggedIndex !== null) removeFromZone(draggedIndex);
          }}
        >
          {availableIndices.map((index, ordem) => (
            <div
              key={`hand-${index}`}
              data-carta={index}
              draggable={!troca}
              style={{ '--ordem': ordem - (availableIndices.length - novas) } as CSSProperties}
              onDragStart={onHandDragStart(index)}
              onDragEnd={onDragEndAny}
              onClick={() => handleHandCardClick(index)}
              className={`carta-na-mao${armedIndex === index ? ' carta-na-mao--escolhida' : ''}${ordem >= availableIndices.length - novas ? ' carta-na-mao--nova' : ''}`}
              aria-pressed={armedIndex === index}
              aria-label={hand[index].name}
              {...comoBotao(() => handleHandCardClick(index))}
            >
              <GoodCard good={hand[index]} selected={armedIndex === index} />
              {ordem >= availableIndices.length - novas && <CardBack />}
            </div>
          ))}
          {availableIndices.length === 0 && <p>Nenhuma carta na mão.</p>}
        </div>
        <div className="mao__acao">{acao}</div>
      </div>
    </MesaDaFase>
  );
}

export default CardPlacementBoard;
