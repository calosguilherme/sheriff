import { RostoDoXerife } from './mesa/Xerife';

// As costas das cartas da caixa: madeira, fio dourado e o Xerife sorrindo debaixo da placa.
function CardBack() {
  return (
    <div className="card-back" aria-label="Carta virada para baixo">
      <svg viewBox="0 0 211 336" aria-hidden="true">
        <rect width="211" height="336" rx="14" fill="#7a4522" />
        <path d="M8 0 V336 M70 0 V20 M140 0 V20 M203 0 V336 M50 316 V336 M120 316 V336 M170 316 V336" stroke="#4b2710" strokeWidth="3" />
        <rect x="18" y="18" width="175" height="300" fill="#8fb1cf" stroke="#e3b23c" strokeWidth="5" />
        <path d="M21 190 V150 H36 V136 H50 V150 H60 V120 L74 100 L88 120 V160 H126 V126 L142 104 L158 126 V146 H176 V132 H190 V315 H21 Z" fill="#7c8aa3" />
        <RostoDoXerife x={21} y={128} width={169} height={187} />
        <rect x="30" y="34" width="151" height="62" fill="#4a2817" stroke="#e3b23c" strokeWidth="4" />
        <text x="105" y="79" textAnchor="middle" fontFamily="MedievalSharp, Georgia, serif" fontSize="42" fontWeight="bold" fill="#fff4d8">Sheriff</text>
        <rect width="211" height="336" rx="14" fill="url(#luz-queda)" opacity="0.6" />
      </svg>
    </div>
  );
}

export default CardBack;
