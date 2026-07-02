import type { Good } from '../../../shared/game/types.js';
import GoodIcon from './goodIcons';

interface Props {
  good: Good;
  selected?: boolean;
  small?: boolean;
  onClick?: () => void;
}

function GoodCard({ good, selected, small, onClick }: Props) {
  const isRoyal = Boolean(good.royalConvertsToGoodId);
  const frameClass = good.type === 'legal' ? 'good-card--legal' : isRoyal ? 'good-card--royal' : 'good-card--illegal';

  return (
    <div
      className={`good-card ${frameClass}${small ? ' good-card--small' : ''}`}
      onClick={onClick}
      title={good.description}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        outline: selected ? '3px solid #b8862f' : 'none',
      }}
    >
      {good.type === 'illegal' && !isRoyal && <span className="good-card__badge contraband-badge" title="Contrabando" />}
      {isRoyal && <span className="good-card__badge" title="Mercadoria Real">👑</span>}

      <div className="good-card__corner">
        <span className="good-card__value">{good.value}</span>
        <span className="good-card__penalty">{good.penalty}</span>
      </div>

      <div className="good-card__illustration">
        <GoodIcon goodId={good.id} />
      </div>

      <strong className="good-card__name">{good.name}</strong>
      {isRoyal && (
        <small className="good-card__royal-note">
          Conta como {good.royalConvertsToCount}× {good.royalConvertsToGoodId}
        </small>
      )}
    </div>
  );
}

export default GoodCard;
