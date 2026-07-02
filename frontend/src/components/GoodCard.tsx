import type { Good } from '../../../shared/game/types.js';
import GoodIcon from './goodIcons';
import legalFrame from '../assets/cards/legal-frame.png';
import illegalFrame from '../assets/cards/illegal-frame.png';
import royalFrame from '../assets/cards/royal-frame.png';

interface Props {
  good: Good;
  selected?: boolean;
  small?: boolean;
  onClick?: () => void;
}

const FRAME_BY_KIND: Record<'legal' | 'illegal' | 'royal', string> = {
  legal: legalFrame,
  illegal: illegalFrame,
  royal: royalFrame,
};

function GoodCard({ good, selected, small, onClick }: Props) {
  const isRoyal = Boolean(good.royalConvertsToGoodId);
  const kind = good.type === 'legal' ? 'legal' : isRoyal ? 'royal' : 'illegal';

  return (
    <div
      className={`good-card good-card--${kind}${small ? ' good-card--small' : ''}`}
      onClick={onClick}
      title={good.description}
      style={{
        backgroundImage: `url(${FRAME_BY_KIND[kind]})`,
        cursor: onClick ? 'pointer' : 'default',
        outline: selected ? '3px solid #b8862f' : 'none',
      }}
    >
      {isRoyal && (
        <span className="good-card__badge" title="Mercadoria Real">
          👑
        </span>
      )}

      <span className="good-card__value" title="Valor">
        {good.value}
      </span>
      <span className="good-card__penalty" title="Penalidade">
        {good.penalty}
      </span>

      <div className="good-card__illustration-wrap">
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

      {good.type === 'illegal' && !isRoyal && (
        <span className="good-card__contraband-badge contraband-badge" title="Contrabando" />
      )}
    </div>
  );
}

export default GoodCard;
