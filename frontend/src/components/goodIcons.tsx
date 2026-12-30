import type { CSSProperties, ReactNode } from 'react';
import { Forma, TINTA, risco } from './pintura';

// Todas as mercadorias são desenhadas aqui, no jeito das cartas da caixa: traço fino de nanquim, sombra
// pintada e cores de tinta velha. Nada de terceiros.
const hachura = { ...risco, stroke: TINTA, strokeOpacity: 0.45, strokeWidth: 1.3 } as const;
const brilho = { ...risco, stroke: '#fff', strokeOpacity: 0.65, strokeWidth: 3 } as const;
const chao = (cx: number, cy: number, rx: number) => <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.13} fill="#5a3a1c" opacity="0.28" />;

function Maca({ cor = '#b3191d', folha = '#4e7d33' }: { cor?: string; folha?: string }) {
  return (
    <>
      {chao(52, 91, 32)}
      <Forma d="M50 32 C38 22 13 28 14 55 C15 76 30 92 42 91 C46 91 48 89 51 89 C54 89 56 91 60 91 C72 90 87 74 86 53 C85 27 61 23 50 32 Z" cor={cor} />
      <path d="M31 40 C25 52 27 68 34 78 M42 40 C38 54 39 70 43 82 M70 38 C76 50 74 66 67 78 M59 40 C63 54 62 68 58 82" {...risco} stroke="#ffd27a" strokeOpacity="0.2" strokeWidth="2.2" />
      <path d="M76 44 C82 58 76 74 65 84 M80 52 C82 62 78 72 71 79" {...hachura} />
      <path d="M37 35 C44 40 57 40 64 34 C59 45 43 45 37 35 Z" fill="#3a0606" opacity="0.55" />
      <path d="M50 38 C49 27 47 19 41 11" {...risco} stroke={TINTA} strokeWidth="6" />
      <path d="M50 38 C49 27 47 19 42 12" {...risco} stroke="#7a4d25" strokeWidth="3" />
      <Forma d="M50 27 C57 13 75 9 90 17 C82 30 65 34 50 27 Z" cor={folha} luz="queda" />
      <path d="M54 26 C64 23 74 20 84 18 M64 23 L68 15 M72 21 L77 14 M66 23 L73 28" {...hachura} />
      <path d="M25 56 C23 47 27 40 34 37" {...brilho} />
    </>
  );
}

function Queijo({ cor = '#f0a81e', veio }: { cor?: string; veio?: string }) {
  return (
    <>
      {chao(54, 86, 40)}
      <Forma d="M9 37 L43 20 L69 32 L36 51 Z" cor={cor} luz="claro" />
      <Forma d="M9 37 L36 51 L36 82 L9 65 Z" cor={cor} luz="queda" />
      <Forma d="M36 51 L69 32 L69 61 L36 82 Z" cor={cor} luz="escuro" />
      <Forma d="M46 70 L76 53 L94 62 L63 80 Z" cor={cor} luz="claro" />
      <Forma d="M46 70 L63 80 L63 87 L46 77 Z" cor={cor} luz="queda" />
      <Forma d="M63 80 L94 62 L94 69 L63 87 Z" cor={cor} luz="escuro" />
      <path d="M13 48 L22 53 M14 57 L28 65 M42 61 L54 54 M45 70 L50 67 M58 47 L65 43" {...hachura} />
      {veio && <path d="M20 36 C28 32 30 38 38 34 M44 28 C50 32 54 28 60 32 M14 46 C18 52 22 50 26 58 M20 62 L30 70 M42 56 C48 60 52 50 62 48 M44 72 C52 66 56 64 64 56 M58 70 C66 72 70 62 82 64" {...risco} stroke={veio} strokeOpacity="0.8" strokeWidth="3.2" />}
      <path d="M17 36 L42 24" {...brilho} strokeWidth="2.5" />
    </>
  );
}

function Pao({ cor = '#9a5a2a', miolo = '#ecd3a0' }: { cor?: string; miolo?: string }) {
  return (
    <>
      {chao(54, 88, 42)}
      <Forma d="M34 33 C44 16 82 12 94 27 C98 33 95 40 93 44 L92 64 C78 74 60 80 46 80 L36 60 Z" cor={cor} />
      <path d="M52 22 C58 26 60 32 59 38 M66 18 C72 23 74 29 72 36 M80 18 C86 22 87 28 86 34" {...risco} stroke="#e4b06a" strokeOpacity="0.75" strokeWidth="4" />
      <path d="M60 74 C72 71 82 67 90 61 M66 68 C76 65 84 61 91 56 M74 61 L91 52" {...hachura} />
      <Forma d="M19 40 C21 29 45 28 50 40 C52 46 48 49 48 52 L49 80 L23 78 L23 53 C19 50 18 46 19 40 Z" cor={cor} luz="queda" />
      <Forma d="M23 41 C26 33 43 32 46 41 C47 46 44 47 44 51 L45 76 L27 74 L27 51 C24 49 22 46 23 41 Z" cor={miolo} luz="claro" fino />
      <Forma d="M5 74 C4 66 14 62 23 64 L47 70 C56 73 55 81 46 84 C34 89 7 85 5 74 Z" cor={cor} luz="queda" />
      <Forma d="M9 73 C9 68 16 66 23 67 L44 72 C50 75 50 78 44 80 C34 84 10 81 9 73 Z" cor={miolo} luz="claro" fino />
      <path d="M31 42 h2 M38 46 h2 M33 55 h2 M39 62 h2 M31 67 h2 M19 72 h2 M28 76 h2 M37 76 h2" {...hachura} strokeWidth="2" />
    </>
  );
}

function Galinha({ pena = '#b6aaa9', pescoco = '#a2532c', cauda = '#7d6f72' }: { pena?: string; pescoco?: string; cauda?: string }) {
  return (
    <>
      {chao(52, 92, 26)}
      <path d="M45 78 L44 90 M59 79 L60 90" {...risco} stroke={TINTA} strokeWidth="6" />
      <path d="M45 78 L44 90 M59 79 L60 90" {...risco} stroke="#c08455" strokeWidth="3" />
      <path d="M33 91 L44 89 L52 92 M50 91 L60 89 L70 92" {...risco} stroke={TINTA} strokeWidth="6.5" />
      <path d="M33 91 L44 89 L52 92 M50 91 L60 89 L70 92" {...risco} stroke="#c08455" strokeWidth="3.4" />
      <Forma d="M70 50 C78 42 84 34 95 25 C93 32 95 34 91 39 C96 39 94 45 90 47 C93 49 90 54 84 57 C80 64 76 62 70 58 Z" cor={cauda} luz="escuro" />
      <Forma d="M32 38 C27 50 27 64 36 74 C46 85 66 83 75 71 C82 62 80 52 86 44 C74 50 62 48 53 42 Z" cor={pena} />
      <path d="M36 66 C42 76 58 80 70 70 M40 72 C48 79 58 79 65 75 M31 56 C32 62 34 66 37 70" {...hachura} />
      <Forma d="M43 50 C52 45 66 49 81 48 C76 54 78 57 72 58 C73 63 67 64 65 64 C63 69 57 68 54 68 C46 66 42 58 43 50 Z" cor={pena} luz="queda" />
      <path d="M49 53 C52 58 57 60 62 59 M56 52 C60 56 66 57 71 55 M50 60 C54 65 59 65 63 63" {...hachura} strokeOpacity="0.7" />
      <Forma d="M28 17 C23 9 29 7 32 10 C32 3 38 4 39 8 C43 3 48 7 45 11 C51 10 51 16 47 20 Z" cor="#c0221f" luz="queda" />
      <Forma d="M28 22 C31 11 47 11 50 22 C52 31 55 38 59 45 L53 46 L52 52 L46 48 L42 54 L38 48 L32 52 L31 45 L27 45 C30 38 27 30 28 22 Z" cor={pescoco} />
      <path d="M34 36 L36 42 M41 38 L43 45 M48 36 L51 42 M37 31 L38 35 M46 30 L48 34" {...hachura} />
      <Forma d="M29 28 C22 32 22 42 27 43 C32 42 32 34 32 30 Z" cor="#c0221f" luz="queda" />
      <Forma d="M29 20 L15 26 L29 30 Z" cor="#d9a045" luz="queda" />
      <circle cx="37" cy="22" r="6.6" fill="#fdfbf4" stroke={TINTA} strokeWidth="1.8" />
      <circle cx="35.6" cy="22.4" r="2.3" fill={TINTA} />
    </>
  );
}

const GRAOS = [[31, 47], [38, 50], [45, 47], [52, 51], [59, 47], [66, 50], [35, 44], [49, 44], [63, 44], [42, 53], [71, 47], [57, 53]];

function Pimenta() {
  return (
    <>
      {chao(50, 90, 34)}
      <Forma d="M13 47 C14 68 24 80 36 84 L34 90 H66 L64 84 C76 80 86 68 87 47 Z" cor="#7d5230" />
      <path d="M17 60 C24 66 76 66 83 60 M22 71 C32 77 68 77 78 71" {...hachura} />
      <ellipse cx="50" cy="47" rx="37" ry="11.5" fill="#a8753f" stroke={TINTA} strokeWidth="1.6" />
      <ellipse cx="50" cy="47.5" rx="30" ry="8.2" fill="#2a1a10" />
      {GRAOS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill="#4d3a30" stroke="#150c07" strokeWidth="1.2" />)}
      {GRAOS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x - 1} cy={y - 1.1} r="1" fill="#c9ab93" />)}
      <Forma d="M54 48 C52 42 55 38 59 36 L74 10 C78 4 87 9 84 15 L69 41 C69 46 66 51 61 51 Z" cor="#b98249" luz="lado" />
      <path d="M65 40 L78 17" {...hachura} />
      <path d="M22 57 C24 66 28 72 33 76" {...brilho} strokeOpacity="0.35" />
    </>
  );
}

function Hidromel() {
  return (
    <>
      {chao(50, 92, 28)}
      <Forma d="M42 19 H58 V38 C60 46 79 50 79 70 C79 87 67 92 50 92 C33 92 21 87 21 70 C21 50 40 46 42 38 Z" cor="#c3bf62" />
      <path d="M23 64 C34 60 66 68 77 63 C81 82 68 90 50 90 C32 90 20 82 23 64 Z" fill="#cf8f1f" />
      <path d="M23 64 C34 60 66 68 77 63 C76 67 34 70 23 64 Z" fill="#f2c758" />
      <path d="M42 19 H58 V38 C60 46 79 50 79 70 C79 87 67 92 50 92 C33 92 21 87 21 70 C21 50 40 46 42 38 Z" fill="url(#luz-bola)" stroke={TINTA} strokeWidth="1.6" />
      <Forma d="M40 14 H60 V22 H40 Z" cor="#a5ad8a" luz="lado" />
      <Forma d="M43 4 H57 L56 15 H44 Z" cor="#a4703c" luz="lado" />
      <path d="M41 30 C46 33 54 33 59 30 M41 34 C46 37 54 37 59 34" {...risco} stroke="#8c6a35" strokeWidth="2.6" />
      <path d="M71 74 C69 81 64 85 58 87 M74 66 C75 72 73 78 69 82" {...hachura} />
      <path d="M30 72 C28 63 34 56 41 53" {...brilho} strokeWidth="3.6" />
    </>
  );
}

function Seda() {
  return (
    <>
      <path d="M14 64 L88 40 L94 52 L30 84 Z" fill="#5a3a1c" opacity="0.28" />
      <path d="M6 44 L20 40" {...risco} stroke={TINTA} strokeWidth="9" />
      <path d="M6 44 L20 40" {...risco} stroke="#b9b3ad" strokeWidth="5" />
      <Forma d="M16 34 C26 28 66 18 78 16 C84 24 90 36 93 47 C74 56 48 66 30 73 C26 60 20 46 16 34 Z" cor="#8e3fa3" luz="queda" />
      <path d="M30 32 C36 44 40 56 42 67 M44 28 C50 40 55 52 57 61 M58 23 C65 34 70 46 72 55 M70 20 C76 30 82 42 84 50" {...hachura} strokeWidth="1.8" />
      <path d="M37 31 C43 43 47 55 49 63 M64 23 C71 34 76 45 78 51" {...brilho} stroke="#e6a6ef" strokeOpacity="0.6" strokeWidth="3.4" />
      <path d="M29 70 C48 63 74 53 92 44 L94 50 C76 59 50 69 31 76 Z" fill="#d9a63a" stroke={TINTA} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M74 18 L79 16 C85 25 91 37 93 47 L88 49 C86 39 80 28 74 18 Z" fill="#d9a63a" stroke={TINTA} strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="21" cy="47" rx="7.5" ry="14.5" transform="rotate(-20 21 47)" fill="#612470" stroke={TINTA} strokeWidth="1.6" />
      <path d="M19 38 C27 41 28 53 24 57 C18 54 17 46 21 44" {...risco} stroke="#d79ce2" strokeWidth="2" />
    </>
  );
}

function Besta() {
  return (
    <g transform="rotate(42 50 50)">
      <path d="M8 40 L50 62 L92 40" {...risco} stroke={TINTA} strokeWidth="3.4" />
      <path d="M8 40 L50 62 L92 40" {...risco} stroke="#e9ddc2" strokeWidth="1.5" />
      <Forma d="M43 14 H57 L58 66 C64 72 60 78 57 80 L59 98 C56 103 44 103 41 98 L43 80 Z" cor="#8b5a30" luz="lado" />
      <path d="M47 20 V74 M53 26 V70 M47 84 V96" {...hachura} />
      <path d="M8 40 C16 20 36 12 50 12 C64 12 84 20 92 40" {...risco} stroke={TINTA} strokeWidth="10" />
      <path d="M8 40 C16 20 36 12 50 12 C64 12 84 20 92 40" {...risco} stroke="#8d8f95" strokeWidth="5.8" />
      <path d="M12 33 C21 19 37 13 50 13" {...risco} stroke="#dfe2e6" strokeWidth="1.8" />
      <Forma d="M42 6 H58 V20 H42 Z" cor="#6b4323" luz="lado" />
      <path d="M44 6 C42 -6 58 -6 56 6" {...risco} stroke={TINTA} strokeWidth="5.4" />
      <path d="M44 6 C42 -6 58 -6 56 6" {...risco} stroke="#8d8f95" strokeWidth="2.6" />
      <circle cx="50" cy="62" r="4.4" fill="#d9c79c" stroke={TINTA} strokeWidth="2" />
    </g>
  );
}

function Fardo() {
  return (
    <>
      {chao(50, 91, 32)}
      <Forma d="M38 27 C20 42 11 62 17 80 C22 92 78 93 84 80 C90 62 80 42 62 27 Z" cor="#b4513a" />
      <Forma d="M32 10 C38 14 41 8 48 12 C54 7 58 14 67 10 C66 18 61 22 62 28 H38 C39 21 34 17 32 10 Z" cor="#c76a4d" luz="queda" />
      <path d="M36 28 C44 32 56 32 64 28" {...risco} stroke={TINTA} strokeWidth="6.5" />
      <path d="M36 28 C44 32 56 32 64 28" {...risco} stroke="#d9b45a" strokeWidth="3.4" />
      <path d="M42 38 C34 50 30 64 32 78 M58 38 C66 50 70 64 68 78 M74 58 C78 68 78 76 74 82 M69 52 C72 58 74 64 74 68" {...hachura} />
      <path d="M26 66 C26 56 31 48 37 42" {...brilho} strokeOpacity="0.4" />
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
  royalGreenApple: <Maca cor="#6fa032" folha="#3f6b2b" />,
  royalGoldenApple: <Maca cor="#dba126" folha="#6d8238" />,
  royalGorgonzola: <Queijo cor="#e9dfc2" veio="#5f7f9e" />,
  royalWholeBread: <Pao cor="#7a4a24" miolo="#c99a62" />,
  royalRyeBread: <Pao cor="#4a2e1b" miolo="#8b6240" />,
  royalRooster: <Galinha pena="#3f5a75" pescoco="#d07a26" cauda="#1f5c4a" />,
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
