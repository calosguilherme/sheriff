import type { ReactNode } from 'react';

// Ícones da casa, no mesmo traço das bolsas e das mercadorias. Substituem os emojis, que mudam de cara em
// cada aparelho.
const T = '#1a0f07';
const linha = { stroke: T, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const vazado = { ...linha, fill: 'none' } as const;

const COURO = '#a9683a';
const PAPEL = '#f3e6c4';
const LATAO = '#dba945';
const FERRO = '#a9b0ba';

const DESENHOS = {
  descarte: (
    <>
      <path d="M50 6 C56 24 80 34 80 62 C80 80 67 94 50 94 C33 94 20 80 20 62 C20 48 29 42 32 30 C38 34 41 39 42 45 C50 36 52 22 50 6 Z" fill="#ec6a24" {...linha} />
      <path d="M51 48 C54 58 65 62 65 74 C65 84 58 89 50 89 C42 89 35 84 35 74 C35 66 41 64 43 58 C47 60 49 62 49 65 C52 60 52 54 51 48 Z" fill="#ffd05a" />
    </>
  ),
  bolsa: (
    <>
      <path d="M18 34 C8 56 8 78 18 90 C34 97 66 97 82 90 C92 78 92 56 82 34 Z" fill={COURO} {...linha} />
      <path d="M14 26 Q50 16 86 26 L84 52 Q50 70 16 52 Z" fill="#c98148" {...linha} />
      <circle cx="32" cy="50" r="5.5" fill={LATAO} stroke={T} strokeWidth="3" />
      <circle cx="50" cy="54" r="5.5" fill={LATAO} stroke={T} strokeWidth="3" />
      <circle cx="68" cy="50" r="5.5" fill={LATAO} stroke={T} strokeWidth="3" />
    </>
  ),
  fala: (
    <>
      <path d="M12 14 H88 C93 14 95 17 95 22 V60 C95 65 92 68 88 68 H52 L30 90 V68 H12 C8 68 5 65 5 60 V22 C5 17 8 14 12 14 Z" fill={PAPEL} {...linha} />
      <path d="M22 34 H78 M22 49 H60" {...vazado} strokeWidth="6" />
    </>
  ),
  lupa: (
    <>
      <path d="M62 62 L90 90" {...vazado} strokeWidth="17" />
      <path d="M63 63 L89 89" stroke={COURO} strokeWidth="8" strokeLinecap="round" />
      <circle cx="42" cy="42" r="31" fill="#cfe3e6" {...linha} />
      <circle cx="42" cy="42" r="31" fill="none" stroke={LATAO} strokeWidth="6" />
      <circle cx="42" cy="42" r="35" {...vazado} strokeWidth="4" />
      <path d="M26 38 C28 29 35 25 42 25" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
    </>
  ),
  barraca: (
    <>
      <path d="M18 44 V90 H82 V44" fill="#7d4e28" {...linha} />
      <path d="M38 90 V62 H62 V90" fill="#2a180c" {...linha} />
      <path d="M20 12 H80 L95 42 C95 54 80 54 80 44 C80 54 65 54 65 44 C65 54 50 54 50 44 C50 54 35 54 35 44 C35 54 20 54 20 44 C20 54 5 54 5 42 Z" fill={PAPEL} {...linha} />
      <path d="M32 12 H44 L42 47 C40 51 35 50 35 44 L22 42 Z M56 12 H68 L78 42 L65 44 C65 50 60 51 58 47 Z" fill="#b5332f" />
    </>
  ),
  moeda: (
    <>
      <circle cx="50" cy="50" r="42" fill={LATAO} {...linha} />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#8a5f1a" strokeWidth="5" />
      <path d="M50 32 L55 44 L68 45 L58 54 L61 67 L50 60 L39 67 L42 54 L32 45 L45 44 Z" fill="#8a5f1a" />
      <path d="M22 40 C26 28 34 21 44 19" stroke="#fff3cf" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  estrela: (
    <path d="M50 5 L62 34 L94 37 L70 58 L77 90 L50 73 L23 90 L30 58 L6 37 L38 34 Z" fill={LATAO} {...linha} />
  ),
  coroa: (
    <>
      <path d="M12 80 L6 30 L30 50 L50 16 L70 50 L94 30 L88 80 Z" fill={LATAO} {...linha} />
      <path d="M14 70 H86" stroke="#8a5f1a" strokeWidth="6" />
      <circle cx="50" cy="60" r="6" fill="#b5332f" stroke={T} strokeWidth="3" />
      <circle cx="50" cy="14" r="7" fill="#fff3cf" stroke={T} strokeWidth="4" />
    </>
  ),
  coroaRainha: (
    <>
      <path d="M14 80 L10 40 L32 56 L50 30 L68 56 L90 40 L86 80 Z" fill="#c3c9d1" {...linha} />
      <path d="M16 70 H84" stroke="#767d88" strokeWidth="6" />
      <circle cx="50" cy="60" r="6" fill="#3a78b8" stroke={T} strokeWidth="3" />
    </>
  ),
  livro: (
    <>
      <path d="M50 24 C38 12 18 12 6 18 V82 C18 76 38 76 50 88 C62 76 82 76 94 82 V18 C82 12 62 12 50 24 Z" fill={PAPEL} {...linha} />
      <path d="M50 24 V88" {...vazado} />
      <path d="M17 34 C25 32 34 33 40 37 M17 50 C25 48 34 49 40 53 M83 34 C75 32 66 33 60 37 M83 50 C75 48 66 49 60 53" {...vazado} strokeWidth="4" />
    </>
  ),
  som: (
    <>
      <path d="M8 36 H26 L52 12 V88 L26 64 H8 Z" fill={LATAO} {...linha} />
      <path d="M66 34 C74 42 74 58 66 66 M79 20 C96 36 96 64 79 80" fill="none" stroke={PAPEL} strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  mudo: (
    <>
      <path d="M8 36 H26 L52 12 V88 L26 64 H8 Z" fill={FERRO} {...linha} />
      <path d="M68 38 L92 62 M92 38 L68 62" fill="none" stroke="#e98a7f" strokeWidth="8" strokeLinecap="round" />
    </>
  ),
  pergaminho: (
    <>
      <path d="M22 12 H84 C90 12 92 26 82 28 V78 C82 90 74 92 70 90 H18 C6 90 8 74 18 74 H22 Z" fill={PAPEL} {...linha} />
      <path d="M18 74 H62 V82 C62 88 66 90 70 90" {...vazado} />
      <path d="M34 30 H68 M34 44 H68 M34 58 H56" {...vazado} strokeWidth="4.5" />
    </>
  ),
  ampulheta: (
    <>
      <path d="M26 14 H74 C74 38 56 42 56 50 C56 58 74 62 74 86 H26 C26 62 44 58 44 50 C44 42 26 38 26 14 Z" fill="#dcebec" {...linha} />
      <path d="M36 30 H64 C60 38 54 42 50 46 C46 42 40 38 36 30 Z M34 82 C36 70 46 66 50 62 C54 66 64 70 66 82 Z" fill={LATAO} />
      <path d="M18 12 H82 M18 88 H82" {...vazado} strokeWidth="13" />
      <path d="M19 12 H81 M19 88 H81" stroke={COURO} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  contrabando: (
    <>
      <path d="M30 26 C14 42 6 62 13 80 C20 94 80 94 87 80 C94 62 86 42 70 26 Z" fill="#8e2a2a" {...linha} />
      <path d="M28 10 C40 18 60 18 72 10 L66 28 H34 Z" fill="#b5423c" {...linha} />
      <path d="M50 42 V64 M50 77 V78" stroke={PAPEL} strokeWidth="9" strokeLinecap="round" />
    </>
  ),
  escudo: (
    <>
      <path d="M50 6 C62 14 76 18 90 18 C90 54 80 80 50 95 C20 80 10 54 10 18 C24 18 38 14 50 6 Z" fill="#c79a4a" {...linha} />
      <path d="M50 24 L56 40 L73 41 L60 52 L64 68 L50 59 L36 68 L40 52 L27 41 L44 40 Z" fill="#6b4a2a" />
    </>
  ),
  passar: (
    <path d="M8 38 H52 V18 L92 50 L52 82 V62 H8 Z" fill="#6fa05a" {...linha} />
  ),
  mais: (
    <g fill={PAPEL}>
      <circle cx="50" cy="18" r="10" />
      <circle cx="50" cy="50" r="10" />
      <circle cx="50" cy="82" r="10" />
    </g>
  ),
  fechar: <path d="M20 20 L80 80 M80 20 L20 80" fill="none" stroke="currentColor" strokeWidth="13" strokeLinecap="round" />,
} satisfies Record<string, ReactNode>;

export type NomeDoIcone = keyof typeof DESENHOS;

function Icone({ nome, className = '' }: { nome: NomeDoIcone; className?: string }) {
  return (
    <svg className={`icone ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      {DESENHOS[nome]}
    </svg>
  );
}

export default Icone;
