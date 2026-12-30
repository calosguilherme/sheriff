import Icone from './Icone';

function CardBack() {
  return (
    <div className="card-back" aria-label="Carta virada para baixo">
      <div className="card-back__emblem"><Icone nome="escudo" /></div>
    </div>
  );
}

export default CardBack;
