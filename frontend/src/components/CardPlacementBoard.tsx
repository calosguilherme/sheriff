import { useEffect, useRef, useState, type DragEvent } from 'react';
import GoodCard from './GoodCard';
import CardBack from './CardBack';
import type { Good } from '../../../shared/game/types.js';

const HOVER_REVEAL_MS = 1000;

interface Props {
  hand: Good[];
  placedIndices: number[];
  onPlacedIndicesChange: (next: number[]) => void;
  destination: 'bag' | 'trash';
  maxCount: number;
  handTitle: string;
  zoneEmptyText: string;
  zoneLabel: (count: number) => string;
  zoneColor?: string;
  revealOnHover?: boolean;
}

function CardPlacementBoard({
  hand,
  placedIndices,
  onPlacedIndicesChange,
  destination,
  maxCount,
  handTitle,
  zoneEmptyText,
  zoneLabel,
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
  };

  const removeFromZone = (index: number) => {
    if (revealTimeoutOwnerRef.current === index) clearPendingHoverTimer();
    if (revealedIndex === index) setRevealedIndex(null);
    onPlacedIndicesChange(placedIndices.filter((i) => i !== index));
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

  return (
    <div className="card-placement-board">
      <div className="card-placement-board__hand-header">
        <strong>{handTitle}</strong>
        <span>{availableIndices.length} carta(s)</span>
      </div>

      <div
        className={`placement-hand-row${isHandDragOver ? ' placement-hand-row--drag-over' : ''}`}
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
          >
            <GoodCard good={hand[index]} selected={armedIndex === index} />
          </div>
        ))}
        {availableIndices.length === 0 && <p>Nenhuma carta disponível.</p>}
      </div>

      <div
        className={`placement-zone placement-zone--${destination}${isZoneDragOver ? ' placement-zone--drag-over' : ''}${
          placedIndices.length === 0 ? ' placement-zone--empty' : ''
        }`}
        style={zoneColor ? { borderColor: zoneColor } : undefined}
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
        <span className="placement-zone__counter">{zoneLabel(placedIndices.length)}</span>
        {placedIndices.length === 0 ? (
          <span>{zoneEmptyText}</span>
        ) : (
          placedIndices.map((index) => (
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
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CardPlacementBoard;
