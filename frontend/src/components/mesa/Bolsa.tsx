import { useId } from 'react';

interface Props {
  cor: string;
  // Quantos dos 3 botões estão abertos, da esquerda para a direita.
  abertos?: 0 | 1 | 2 | 3;
}

const BOTOES_X = [66, 110, 154];
const ABA_FECHADA = 116;
const ABA_ABERTA = 70;

function desenhoDaAba(abertos: number): string {
  const [e, m, d] = BOTOES_X.map((_, indice) => (indice < abertos ? ABA_ABERTA : ABA_FECHADA));
  return (
    `M28 60 Q110 40 192 60 L190 ${d - 4} Q160 ${d + 16} 132 ${(m + d) / 2 + 7} ` +
    `Q110 ${m + 13} 88 ${(e + m) / 2 + 7} Q60 ${e + 16} 30 ${e - 4} Z`
  );
}

function Bolsa({ cor, abertos = 0 }: Props) {
  const id = useId();
  const aba = desenhoDaAba(abertos);
  return (
    <svg className="bolsa" viewBox="0 0 220 230" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-lado`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.28" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id={`${id}-queda`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <pattern id={`${id}-trama`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
          <path d="M0 0h5M0 2.5h5" stroke="#000" strokeOpacity="0.16" strokeWidth="0.8" />
          <path d="M0 0v5M2.5 0v5" stroke="#fff" strokeOpacity="0.09" strokeWidth="0.8" />
        </pattern>
        <radialGradient id={`${id}-metal`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.45" stopColor="#c99a3f" />
          <stop offset="1" stopColor="#5a3a12" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="214" rx="86" ry="11" fill="#000" opacity="0.4" />
      <path id={`${id}-corpo`} d="M34 66 C16 112 14 172 34 205 C62 222 158 222 186 205 C206 172 204 112 186 66 Z" fill={cor} />
      {[`url(#${id}-trama)`, `url(#${id}-lado)`].map((preenchimento) => (
        <use key={preenchimento} href={`#${id}-corpo`} style={{ fill: preenchimento }} />
      ))}
      <path
        d="M34 66 C16 112 14 172 34 205 C62 222 158 222 186 205 C206 172 204 112 186 66 Z"
        fill={`url(#${id}-lado)`}
        stroke="#1a0f07"
        strokeWidth="3"
      />
      <path d="M58 128 C52 160 56 184 66 200 M96 134 C92 164 96 188 102 204 M150 130 C158 160 154 186 144 202" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 198 C72 211 148 211 176 198" fill="none" stroke="#f3e3bd" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="6 5" />
      <path d="M34 64 Q110 46 186 64 L186 86 Q110 104 34 86 Z" fill="#120a05" />
      {BOTOES_X.map((x) => (
        <circle key={x} cx={x} cy="110" r="6" fill="#20140a" stroke="#c99a3f" strokeOpacity="0.7" strokeWidth="2" />
      ))}
      <path className="bolsa__aba" d={aba} style={{ d: `path("${aba}")` } as React.CSSProperties} fill={cor} stroke="#1a0f07" strokeWidth="3" />
      <path className="bolsa__aba" d={aba} style={{ d: `path("${aba}")` } as React.CSSProperties} fill={`url(#${id}-queda)`} />
      {BOTOES_X.map((x, indice) => (
        <circle
          key={x}
          className="bolsa__botao"
          cx={x}
          cy="106"
          r="9"
          fill={`url(#${id}-metal)`}
          stroke="#2a1808"
          strokeWidth="2"
          style={{ transform: indice < abertos ? `translateY(${ABA_ABERTA - ABA_FECHADA}px)` : undefined }}
        />
      ))}
    </svg>
  );
}

export default Bolsa;
