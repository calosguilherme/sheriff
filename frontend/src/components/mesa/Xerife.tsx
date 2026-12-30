import { Forma, TINTA, risco } from '../pintura';

const VULTO = 'M60 6 C46 6 41 16 43 28 C32 34 18 44 15 62 C10 84 10 116 14 134 L38 138 L36 148 H58 L60 140 L62 148 H86 L84 138 L106 134 C110 114 110 84 105 62 C102 44 88 34 77 28 C79 16 74 6 60 6 Z';

const TRAJES = {
  xerife: { roupa: '#b3201f', capa: '#6d1518', listra: '#f0dfbd' },
  fiscal: { roupa: '#3d5f86', capa: '#22344d', listra: '#cdd6dc' },
};

function Figura({ traje }: { traje: keyof typeof TRAJES }) {
  const { roupa, capa, listra } = TRAJES[traje];
  return (
    <>
      <Forma d="M32 44 C16 66 12 104 15 132 C28 136 34 132 40 128 H80 C86 132 92 136 105 132 C108 104 104 66 88 44 Z" cor={capa} luz="queda" />
      <Forma d="M41 112 H57 L56 136 C58 142 56 146 50 146 H36 C35 141 39 138 41 135 Z M63 112 H79 L79 135 C81 138 85 141 84 146 H70 C64 146 62 142 64 136 Z" cor="#2b2422" luz="lado" />
      <Forma d="M37 46 C26 66 28 100 37 118 C50 124 70 124 83 118 C92 100 94 66 83 46 C72 38 48 38 37 46 Z" cor={roupa} />
      <path d="M52 44 H68 L70 120 H50 Z" fill="#d9a63a" stroke={TINTA} strokeWidth="1.4" />
      <path d="M52 44 H68 L70 120 H50 Z" fill="url(#luz-queda)" />
      <path d="M60 50 V118" {...risco} stroke="#7c5312" strokeWidth="1.4" strokeDasharray="2 4" />
      <Forma d="M31 96 C46 104 74 104 89 96 L88 104 C74 112 46 112 32 104 Z" cor="#3a2a20" luz="queda" />
      <Forma d="M53 98 H67 V110 H53 Z" cor="#e2b13f" luz="claro" />
      {[-1, 1].map((lado) => (
        <g key={lado} transform={lado === 1 ? 'translate(120 0) scale(-1 1)' : undefined}>
          <Forma d="M36 46 C22 46 14 58 17 72 C20 82 32 82 38 74 C42 64 42 52 36 46 Z" cor={roupa} />
          <path d="M29 48 C22 56 21 68 25 78 M36 49 C30 58 30 68 33 78" {...risco} stroke={listra} strokeWidth="4" />
          <Forma d="M18 74 C20 88 26 96 36 98 L40 90 C34 86 32 82 31 76 Z" cor="#3a2f2c" luz="queda" />
          <circle cx="38" cy="94" r="5.6" fill="#4b3d38" stroke={TINTA} strokeWidth="1.4" />
        </g>
      ))}
      <Forma d="M34 46 C30 40 36 36 40 37 C42 32 50 33 53 36 H67 C70 33 78 32 80 37 C84 36 90 40 86 46 C88 51 82 55 78 52 C74 57 66 56 63 53 C61 58 55 57 53 53 C48 57 43 56 41 52 C37 55 31 51 34 46 Z" cor="#efe2c6" luz="queda" />
      <path d="M42 44 l3 4 M52 46 l1 5 M66 46 l-1 5 M77 44 l-3 4" {...risco} stroke={TINTA} strokeOpacity="0.5" strokeWidth="1.2" />
      <Forma d="M43 26 C38 8 50 3 61 4 C74 4 82 12 77 27 C78 34 74 40 72 40 L48 40 C45 38 42 32 43 26 Z" cor="#26201f" luz="claro" />
      <Forma d="M46 21 C46 12 74 12 74 21 C75 32 70 43 60 45 C50 43 45 32 46 21 Z" cor="#e3b08c" luz="queda" />
      <path d="M48 24 C52 21 55 22 58 25 M72 24 C68 21 65 22 62 25" {...risco} stroke="#1c1412" strokeWidth="2.8" />
      <circle cx="53.5" cy="27" r="1.5" fill="#1c1412" /><circle cx="66.5" cy="27" r="1.5" fill="#1c1412" />
      <path d="M60 26 C58 30 57 32 60 33" {...risco} stroke="#8d5234" strokeWidth="1.6" />
      <path d="M60 34 C55 31 52 36 48 33 M60 34 C65 31 68 36 72 33" {...risco} stroke="#1c1412" strokeWidth="2.2" />
      <path d="M55 38 C58 40 63 39 66 36" {...risco} stroke="#7a2a22" strokeWidth="1.6" />
      <path d="M56 41 H64 L60 49 Z" fill="#1c1412" />
      <path d="M43 62 L45.4 67 L51 67.6 L46.8 71.4 L48 77 L43 74.2 L38 77 L39.2 71.4 L35 67.6 L40.6 67 Z" fill="#f2c94c" stroke={TINTA} strokeWidth="1.4" strokeLinejoin="round" />
    </>
  );
}

// O Xerife de papelão em pé, com a sobra branca do recorte e o pezinho de plástico.
export function XerifeEmPe({ fiscal }: { fiscal?: boolean }) {
  return (
    <svg className="xerife-em-pe" viewBox="0 0 120 166" aria-hidden="true">
      <ellipse cx="60" cy="158" rx="34" ry="7" fill="#000" opacity="0.4" />
      <path d={VULTO} fill="#2f2b2a" stroke="#2f2b2a" strokeWidth="11" strokeLinejoin="round" transform="translate(-2.5 1.5)" />
      <path d={VULTO} fill="#f7f5f0" stroke="#f7f5f0" strokeWidth="10" strokeLinejoin="round" />
      <path d="M44 142 H76 V156 H44 Z" fill="#dfe6ea" fillOpacity="0.85" stroke="#fff" />
      <ellipse cx="60" cy="156" rx="28" ry="5" fill="#dfe6ea" fillOpacity="0.8" stroke="#fff" />
      <Figura traje={fiscal ? 'fiscal' : 'xerife'} />
    </svg>
  );
}

export function RostoDoXerife(props: { x: number; y: number; width: number; height: number }) {
  return (
    <svg {...props} viewBox="16 0 88 78" preserveAspectRatio="xMidYMin slice">
      <Figura traje="xerife" />
    </svg>
  );
}
