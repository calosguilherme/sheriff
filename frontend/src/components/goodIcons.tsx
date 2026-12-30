import type { CSSProperties, ReactNode } from 'react';

// Todas as mercadorias são desenhadas aqui, no mesmo traço das bolsas: contorno escuro e grosso, luz vindo
// do alto à esquerda, uma sombra e um brilho. Nada de terceiros.
const TINTA = '#1a0f07';

const contorno = { stroke: TINTA, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const risco = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const sombra = { fill: '#000', opacity: 0.22 } as const;
const brilho = { stroke: '#fff', strokeOpacity: 0.6, strokeWidth: 4, ...risco } as const;

const MACA = 'M50 33 C40 23 14 26 14 54 C14 76 31 92 42 92 C46 92 47 90 50 90 C53 90 54 92 58 92 C69 92 86 76 86 54 C86 26 60 23 50 33 Z';

function Maca({ cor = '#c9302c', folha = '#4c8f3c' }: { cor?: string; folha?: string }) {
  return (
    <>
      <path d={MACA} fill={cor} />
      <path d="M70 31 C84 46 80 74 58 92 C69 92 86 76 86 54 C86 40 80 33 70 31 Z" {...sombra} />
      <path d={MACA} fill="none" {...contorno} />
      <path d="M50 35 C49 24 52 15 59 9" {...risco} stroke={TINTA} strokeWidth="8" />
      <path d="M50 34 C49 24 52 16 58 11" {...risco} stroke="#7a4a22" strokeWidth="3.5" />
      <path d="M53 24 C60 9 78 8 88 16 C81 28 65 32 53 24 Z" fill={folha} {...contorno} strokeWidth="3.5" />
      <path d="M58 22 C66 19 74 17 82 17" {...risco} stroke={TINTA} strokeOpacity="0.45" strokeWidth="2" />
      <path d="M25 58 C24 47 29 39 37 38" {...brilho} />
    </>
  );
}

function Queijo({ cor = '#f0b93a', casca = '#c98a24', furo = '#b97a1c' }: { cor?: string; casca?: string; furo?: string }) {
  return (
    <>
      <path d="M8 52 L58 20 C76 24 90 36 93 52 Z" fill={cor} {...contorno} />
      <path d="M8 52 H93 V80 H8 Z" fill={cor} {...contorno} />
      <path d="M8 70 H93 V80 H8 Z" fill={casca} opacity="0.75" />
      <path d="M58 20 C76 24 90 36 93 52 L80 52 C78 40 70 29 58 20 Z" fill={casca} opacity="0.7" />
      <path d="M8 52 L58 20 C76 24 90 36 93 52 V80 H8 Z M8 52 H93" fill="none" {...contorno} />
      <ellipse cx="29" cy="64" rx="8" ry="6.5" fill={furo} stroke={TINTA} strokeWidth="2.5" />
      <circle cx="57" cy="68" r="5" fill={furo} stroke={TINTA} strokeWidth="2.5" />
      <ellipse cx="77" cy="62" rx="6" ry="5" fill={furo} stroke={TINTA} strokeWidth="2.5" />
      <ellipse cx="50" cy="39" rx="7" ry="3.6" fill={furo} stroke={TINTA} strokeWidth="2.5" />
      <path d="M22 47 L40 35.5" {...brilho} strokeWidth="3.5" />
    </>
  );
}

const PAO = 'M7 60 C5 38 25 25 50 25 C75 25 95 38 93 60 C92 74 82 79 70 79 H30 C18 79 8 74 7 60 Z';

function Pao({ cor = '#d1913f', corte = '#f3d493' }: { cor?: string; corte?: string }) {
  return (
    <>
      <path d={PAO} fill={cor} />
      <path d="M8 62 C20 71 80 71 92 62 C91 74 82 79 70 79 H30 C18 79 9 74 8 62 Z" {...sombra} />
      <path d={PAO} fill="none" {...contorno} />
      {[24, 45, 66].map((x) => (
        <path key={x} d={`M${x} 33 C${x + 13} 38 ${x + 16} 50 ${x + 11} 60 C${x + 2} 55 ${x - 3} 43 ${x} 33 Z`} fill={corte} stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
      ))}
      <path d="M14 53 C15 46 18 41 23 38" {...brilho} strokeWidth="3.5" />
    </>
  );
}

const GALINHA = 'M29 27 C29 14 41 9 49 15 C56 20 55 31 58 39 C65 46 75 42 80 27 C94 38 95 59 82 71 C72 81 47 84 34 74 C20 64 20 47 27 38 Z';

function Galinha({ pena = '#fbf1da', asa = '#e2c48f', crista = '#cf3530' }: { pena?: string; asa?: string; crista?: string }) {
  return (
    <>
      <path d="M43 78 V92 M37 93 H50 M61 78 V92 M55 93 H68" {...risco} stroke={TINTA} strokeWidth="8" />
      <path d="M43 78 V92 M38 93 H49 M61 78 V92 M56 93 H67" {...risco} stroke="#eda02f" strokeWidth="3.5" />
      <path d="M30 18 C26 8 34 6 36 11 C37 3 45 3 45 10 C50 5 56 10 50 17 Z" fill={crista} {...contorno} strokeWidth="3.5" />
      <path d="M29 24 L13 31 L28 35 Z" fill="#eda02f" {...contorno} strokeWidth="3.5" />
      <path d={GALINHA} fill={pena} />
      <path d="M22 58 C33 74 70 78 90 56 C87 68 78 80 60 80 C40 82 23 72 22 58 Z" {...sombra} opacity="0.15" />
      <path d={GALINHA} fill="none" {...contorno} />
      <path d="M26 35 C22 42 28 46 32 40 Z" fill={crista} {...contorno} strokeWidth="3" />
      <path d="M43 52 C54 46 70 49 75 59 C66 70 49 69 43 52 Z" fill={asa} {...contorno} strokeWidth="3.5" />
      <path d="M52 56 C58 60 64 61 69 60" {...risco} stroke={TINTA} strokeOpacity="0.5" strokeWidth="2.5" />
      <circle cx="39" cy="24" r="3.6" fill={TINTA} />
      <circle cx="37.8" cy="22.8" r="1.2" fill="#fff" />
    </>
  );
}

const PIMENTA = 'M66 24 C82 27 88 43 76 58 C63 76 38 90 12 87 C27 79 36 68 41 53 C45 38 52 24 66 24 Z';

function Pimenta() {
  return (
    <>
      <path d={PIMENTA} fill="#d8291f" />
      <path d="M78 32 C84 46 66 72 30 84 C58 82 90 58 84 38 Z" {...sombra} />
      <path d={PIMENTA} fill="none" {...contorno} />
      <path d="M47 27 C54 17 74 13 86 27 C79 33 74 29 69 33 C63 28 55 34 47 27 Z" fill="#4f8f36" {...contorno} strokeWidth="3.5" />
      <path d="M68 20 C68 11 74 6 83 6" {...risco} stroke={TINTA} strokeWidth="9" />
      <path d="M68 20 C68 12 74 7 82 7" {...risco} stroke="#5fa544" strokeWidth="4.5" />
      <path d="M51 45 C48 56 42 66 35 73" {...brilho} />
    </>
  );
}

function Hidromel() {
  return (
    <>
      <path d="M69 44 C93 38 95 76 69 73" {...risco} stroke={TINTA} strokeWidth="13" />
      <path d="M69 44 C91 39 92 74 69 73" {...risco} stroke="#8d5c2c" strokeWidth="6" />
      <path d="M17 34 H71 L67 90 H21 Z" fill="#a56a32" {...contorno} />
      <path d="M31 36 L33 88 M44 36 V88 M57 36 L55 88" {...risco} stroke={TINTA} strokeOpacity="0.4" strokeWidth="2.5" />
      <path d="M59 36 H71 L67 90 H57 Z" {...sombra} />
      <path d="M18 47 H70.5 L70 55 H18.7 Z M19.8 73 H68.8 L68.2 81 H20.4 Z" fill="#8f949c" stroke={TINTA} strokeWidth="3" strokeLinejoin="round" />
      <path d="M13 34 C5 22 19 13 27 19 C32 8 49 8 53 17 C64 11 79 20 74 33 C73 43 63 40 62 35 C58 42 50 40 48 36 C46 51 36 50 35 37 C28 43 17 43 13 34 Z" fill="#fff3cf" {...contorno} />
      <path d="M25 27 C29 22 34 21 38 23" {...risco} stroke="#e4bd62" strokeWidth="3.5" />
    </>
  );
}

function Seda() {
  return (
    <>
      <path d="M22 46 C14 60 30 66 22 90 C38 84 58 96 80 86 C72 70 86 62 80 44 Z" fill="#a24ab0" {...contorno} />
      <path d="M38 52 C34 66 44 72 38 86 M58 52 C54 68 64 74 60 89" {...risco} stroke={TINTA} strokeOpacity="0.4" strokeWidth="3" />
      <path d="M48 54 C45 66 54 74 49 86" {...risco} stroke="#e7a9ee" strokeWidth="4" />
      <path d="M22 22 H80 C92 22 92 52 80 52 H22 Z" fill="#c268cd" {...contorno} />
      <path d="M22 41 H88 C86 48 84 52 80 52 H22 Z" {...sombra} />
      <ellipse cx="22" cy="37" rx="11" ry="15" fill="#7d2f8c" {...contorno} />
      <path d="M22 29 C28 31 28 43 22 45 C17 43 18 35 22 35" {...risco} stroke="#e7a9ee" strokeWidth="3" />
      <path d="M40 29 H70" {...brilho} />
    </>
  );
}

function Besta() {
  return (
    <>
      <path d="M12 46 C24 8 76 8 88 46" {...risco} stroke={TINTA} strokeWidth="13" />
      <path d="M12 46 C24 9 76 9 88 46" {...risco} stroke="#98a0ab" strokeWidth="6" />
      <path d="M12 46 L50 60 L88 46" {...risco} stroke={TINTA} strokeWidth="5" />
      <path d="M12 46 L50 60 L88 46" {...risco} stroke="#f0e2bd" strokeWidth="2" />
      <path d="M44 22 H56 L58 82 C58 95 42 95 42 82 Z" fill="#95602f" {...contorno} />
      <path d="M52 24 H56 L58 82 C58 90 54 92 51 92 Z" {...sombra} />
      <path d="M50 6 V58" {...risco} stroke={TINTA} strokeWidth="7" />
      <path d="M50 10 V58" {...risco} stroke="#e8d3a0" strokeWidth="3" />
      <path d="M50 1 L58 15 H42 Z" fill="#c9ced6" {...contorno} strokeWidth="3" />
      <path d="M57 70 C68 70 68 82 57 82" {...risco} stroke={TINTA} strokeWidth="4" />
    </>
  );
}

function Fardo() {
  return (
    <>
      <path d="M35 24 C18 42 10 60 16 80 C22 92 78 92 84 80 C90 60 82 42 65 24 Z" fill="#a9835a" {...contorno} />
      <path d="M31 14 C42 21 58 21 69 14 L64 27 H36 Z" fill="#8f6b45" {...contorno} />
      <path d="M36 27 H64" {...risco} stroke={TINTA} strokeWidth="6" />
      <path d="M41 49 C42 39 60 39 59 50 C58 57 50 57 50 65 M50 74 V75" {...risco} stroke={TINTA} strokeWidth="6" />
    </>
  );
}

const DESENHOS: Record<string, ReactNode> = {
  apple: <Maca />,
  cheese: <Queijo />,
  bread: <Pao />,
  chicken: <Galinha />,
  pepper: <Pimenta />,
  mead: <Hidromel />,
  silk: <Seda />,
  crossbow: <Besta />,
  royalGreenApple: <Maca cor="#7fb23c" folha="#3a7030" />,
  royalGoldenApple: <Maca cor="#efb42d" folha="#6f8f35" />,
  royalGorgonzola: <Queijo cor="#f3ead0" casca="#c8bb94" furo="#4f7ea6" />,
  royalWholeBread: <Pao cor="#9c6432" corte="#dcb27a" />,
  royalRyeBread: <Pao cor="#6f4322" corte="#b98a58" />,
  royalRooster: <Galinha pena="#c9572b" asa="#2f6b57" crista="#e8b93a" />,
};

interface GoodIconProps {
  goodId: string;
  style?: CSSProperties;
}

function GoodIcon({ goodId, style }: GoodIconProps) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="mercadoria" style={style}>
      {DESENHOS[goodId] ?? <Fardo />}
    </svg>
  );
}

export default GoodIcon;
