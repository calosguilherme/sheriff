import { useEffect, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import GoodCard from './GoodCard';
import CardBack from './CardBack';
import Icone from './Icone';
import Bolsa from './mesa/Bolsa';
import MesaDaFase, { COR_PADRAO, type ContextoDaMesa } from './mesa/MesaDaFase';
import { tocar } from '../som';
import type { Good, Player } from '../../../shared/game/types.js';

const HOVER_REVEAL_MS = 1000;

const TEXTOS = {
  trash: { vazia: 'Toque numa carta e depois aqui, ou arraste.', armada: 'Toque no fogo para se livrar dela.', contagem: 'no fogo', placa: 'Hora de trocar cartas' },
  bag: { vazia: 'Toque numa carta e depois aqui, ou arraste.', armada: 'Toque na bolsa para guardar.', contagem: 'na bolsa', placa: 'Agora sim: encha a bolsa' },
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
}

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
    if (placedIndices.includes(index) || placedIndices.length >= maxCount) return;
    onPlacedIndicesChange([...placedIndices, index]);
    tocar('carta');
  };

  const removeFromZone = (index: number) => {
    if (revealTimeoutOwnerRef.current === index) clearPendingHoverTimer();
    if (revealedIndex === index) setRevealedIndex(null);
    onPlacedIndicesChange(placedIndices.filter((i) => i !== index));
    tocar('carta');
  };

  const handleHandCardClick = (index: number) => {
    if (suppressNextClickRef.current) return;
    if (zoneArmed) {
      placeIndex(index);
      setZoneArmed(false);
      return;
    }
    setArmedIndex((current) => (current === index ? null : index));
  };

  const handleZoneClick = () => {
    if (suppressNextClickRef.current) return;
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

  const destino = (
    <>
    <div
      className={`mesa__tapete placement-zone placement-zone--${destination}${isZoneDragOver ? ' placement-zone--drag-over' : ''}${
        placedIndices.length === 0 ? ' placement-zone--empty' : ''
      }${armada || zoneArmed ? ' placement-zone--armada' : ''}`}
      {...comoBotao(handleZoneClick)}
      aria-label={destination === 'bag' ? 'Bolsa' : 'Fogo: cartas para trocar'}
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
      <span className="placement-zone__counter">
        {placedIndices.length} de {maxCount} {textos.contagem}
      </span>
      {placedIndices.length === 0 || armada ? <span>{armada ? textos.armada : zoneArmed ? 'Agora toque numa carta.' : textos.vazia}</span> : null}
      {placedIndices.length > 0 && (
        <span className="placement-zone__cartas">
        {placedIndices.map((index) => (
          <div
            key={`zone-${index}`}
            className={`card-slot${revealedIndex === index ? ' card-slot--active' : ''}`}
            draggable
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
            {destination === 'trash' && <Icone nome="descarte" className="card-slot__fogo" />}
          </div>
        ))}
        </span>
      )}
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
          className={`placement-hand-row${isHandDragOver ? ' placement-hand-row--drag-over' : ''}`}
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
          {availableIndices.map((index) => (
            <div
              key={`hand-${index}`}
              draggable
              onDragStart={onHandDragStart(index)}
              onDragEnd={onDragEndAny}
              onClick={() => handleHandCardClick(index)}
              className={`carta-na-mao${armedIndex === index ? ' carta-na-mao--escolhida' : ''}`}
              aria-pressed={armedIndex === index}
              aria-label={hand[index].name}
              {...comoBotao(() => handleHandCardClick(index))}
            >
              <GoodCard good={hand[index]} selected={armedIndex === index} />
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
