import { useId } from 'react';

interface Props {
  cor: string;
  // Quantos dos 3 botões estão abertos, da esquerda para a direita.
  abertos?: 0 | 1 | 2 | 3;
}

const BOTOES_X = [70, 110, 150];
const ABA_FECHADA = 104;
const ABA_ABERTA = 58;
const CORPO = 'M36 34 C35 90 32 150 30 212 Q31 220 40 219 C86 222 134 222 180 219 Q189 220 190 212 C188 150 185 90 184 34 Z';

// A aba dobra para a frente com os cantos cortados, como no envelope da caixa.
function desenhoDaAba(abertos: number): string {
  const [e, m, d] = BOTOES_X.map((_, indice) => (indice < abertos ? ABA_ABERTA : ABA_FECHADA));
  return (
    `M35 32 Q110 26 185 32 L186 ${d - 22} L166 ${d + 13} Q148 ${d + 16} 130 ${(m + d) / 2 + 16} ` +
    `Q110 ${m + 17} 90 ${(e + m) / 2 + 16} Q72 ${e + 16} 54 ${e + 13} L34 ${e - 22} Z`
  );
}

function Bolsa({ cor, abertos = 0 }: Props) {
  const id = useId();
  const aba = desenhoDaAba(abertos);
  const formaDaAba = { d: `path("${aba}")` } as React.CSSProperties;
  return (
    <svg className="bolsa" viewBox="0 0 220 230" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-pano`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.02" />
          <stop offset="0.46" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.58" stopColor="#000" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}-queda`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id={`${id}-metal`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      <path d="M42 52 L38 222 Q112 232 198 222 L192 60 Z" fill="#000" opacity="0.38" />
      <path d={CORPO} fill={cor} />
      <path d={CORPO} fill={`url(#${id}-pano)`} stroke="#1c110a" strokeWidth="2.5" />
      <path d="M52 140 C70 150 88 148 104 160 M168 128 C152 146 150 172 158 196 M60 196 C76 188 92 192 108 202" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="4" strokeLinecap="round" />
      <path d="M54 136 C72 146 90 144 106 156 M172 128 C156 146 154 172 162 194" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 60 L38 210 Q110 216 182 210 L180 60" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.6" strokeDasharray="5 4" />
      <path d="M35 34 Q110 28 185 34 L186 88 Q110 98 34 88 Z" fill="#140c08" />
      {BOTOES_X.map((x) => (
        <circle key={x} cx={x} cy="106" r="6" fill="#20140a" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
      ))}
      <path className="bolsa__aba" d={aba} style={formaDaAba} fill={cor} stroke="#1c110a" strokeWidth="2.5" />
      <path className="bolsa__aba" d={aba} style={formaDaAba} fill={`url(#${id}-queda)`} />
      {BOTOES_X.map((x, indice) => (
        <g key={x} className="bolsa__botao" style={{ transform: indice < abertos ? `translateY(${ABA_ABERTA - ABA_FECHADA}px)` : undefined }}>
          <circle cx={x} cy={ABA_FECHADA - 2} r="8.5" fill={cor} stroke="#1c110a" strokeWidth="2" />
          <circle cx={x} cy={ABA_FECHADA - 2} r="8.5" fill={`url(#${id}-metal)`} />
        </g>
      ))}
    </svg>
  );
}

export default Bolsa;
