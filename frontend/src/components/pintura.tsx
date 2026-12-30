// O pincel da casa: toda figura é cor chapada, luz pintada por cima e um traço fino de nanquim.
export const TINTA = '#2b170c';
export const risco = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export type Luz = 'bola' | 'queda' | 'lado' | 'claro' | 'escuro';

interface Props {
  d: string;
  cor: string;
  luz?: Luz;
  fino?: boolean;
}

export function Forma({ d, cor, luz = 'bola', fino }: Props) {
  return (
    <>
      <path d={d} fill={cor} />
      <path d={d} fill={`url(#luz-${luz})`} stroke={TINTA} strokeWidth={fino ? 1 : 1.6} strokeLinejoin="round" />
    </>
  );
}

const parada = (offset: number, cor: string, opacidade: number) => <stop key={offset} offset={offset} stopColor={cor} stopOpacity={opacidade} />;

// As luzes ficam num lugar só da página. Escondidas com tamanho zero: com display none, o navegador não as usa.
export function Luzes() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <radialGradient id="luz-bola" cx="0.34" cy="0.28" r="0.85">
          {[parada(0, '#fff6dc', 0.5), parada(0.35, '#fff6dc', 0.08), parada(0.62, '#1d0a14', 0.12), parada(1, '#1d0a14', 0.62)]}
        </radialGradient>
        <linearGradient id="luz-queda" x1="0" x2="0.25" y1="0" y2="1">
          {[parada(0, '#fff6dc', 0.32), parada(0.45, '#fff6dc', 0), parada(1, '#1d0a14', 0.45)]}
        </linearGradient>
        <linearGradient id="luz-lado">
          {[parada(0, '#fff6dc', 0.35), parada(0.45, '#fff6dc', 0), parada(1, '#1d0a14', 0.5)]}
        </linearGradient>
        <linearGradient id="luz-claro" x1="0" x2="1" y1="0" y2="1">
          {[parada(0, '#fff6dc', 0.5), parada(1, '#fff6dc', 0.08)]}
        </linearGradient>
        <linearGradient id="luz-escuro" x1="0" x2="1" y1="0" y2="1">
          {[parada(0, '#1d0a14', 0.16), parada(1, '#1d0a14', 0.42)]}
        </linearGradient>
      </defs>
    </svg>
  );
}
