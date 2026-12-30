import type { ReactNode } from 'react';
import { Forma, TINTA, risco } from '../pintura';
import { PLAYER_COLOR_PALETTE, legalGoods, findGoodById } from '../../../../shared/game/rules.ts';
import type { Crown } from '../../../../shared/game/highlights.ts';
import type { Good } from '../../../../shared/game/types.js';
import CardBack from '../CardBack';
import GoodIcon from '../goodIcons';
import Icone from '../Icone';

const OURO = '#e3b23c';
const TREVO = 'M50 4 C66 4 74 14 73 27 C86 26 96 34 96 50 C96 66 86 74 73 73 C74 86 66 96 50 96 C34 96 26 86 27 73 C14 74 4 66 4 50 C4 34 14 26 27 27 C26 14 34 4 50 4 Z';

interface Gente {
  pele: string;
  cabelo: string;
  frente?: ReactNode;
  tras?: ReactNode;
}

// Um mercador para cada cor, todos desenhados aqui. Medidas numa caixa de 100 por 100, rosto no centro.
const GENTE: Gente[] = [
  { // azul: padeiro ruivo de touca
    pele: '#eab78f', cabelo: '#b5471f',
    frente: <><Forma d="M31 30 C24 14 38 8 45 13 C50 4 64 6 65 14 C76 12 78 24 69 31 C58 26 42 26 31 30 Z" cor="#efe7d6" luz="queda" /><path d="M40 47 h1 M44 49 h1 M57 49 h1 M61 47 h1" {...risco} stroke="#b5673a" strokeWidth="1.8" /></>,
  },
  { // amarelo: queijeiro loiro de queixo largo
    pele: '#e8b088', cabelo: '#dca53a',
    frente: <Forma d="M31 34 C28 16 44 12 54 15 C68 14 74 24 69 35 C64 28 58 27 54 28 C46 24 38 27 31 34 Z" cor="#dca53a" luz="queda" />,
  },
  { // preto: mercador de especiarias, turbante listrado e cavanhaque
    pele: '#c98f66', cabelo: '#201b20',
    frente: <><Forma d="M26 30 C18 12 38 2 52 8 C70 2 82 16 73 31 C58 25 42 25 26 30 Z" cor="#2c2a33" luz="queda" /><path d="M34 27 C32 18 38 10 46 8 M50 25 C49 17 52 11 57 7 M65 27 C67 20 68 15 66 10" {...risco} stroke="#e9e2d2" strokeWidth="4.5" /><circle cx="50" cy="22" r="4" fill="#b3201f" stroke={TINTA} /><path d="M44 58 H56 L50 71 Z" fill="#201b20" /></>,
  },
  { // vermelho: caçador de capuz com pena
    pele: '#e3ac86', cabelo: '#6a3a1f',
    tras: <Forma d="M24 72 C18 40 26 10 50 8 C74 10 82 40 76 72 Z" cor="#a8242a" />,
    frente: <><path d="M31 52 C28 22 42 15 50 15 C58 15 72 22 69 52 C70 34 62 25 50 25 C38 25 30 34 31 52 Z" fill="#a8242a" stroke={TINTA} strokeWidth="1.6" /><Forma d="M64 20 C68 6 80 0 88 2 C86 12 76 22 66 24 Z" cor="#e9e2d2" luz="queda" /></>,
  },
  { // verde: fruteira de cabelo comprido e gorro
    pele: '#efc19c', cabelo: '#dba63f',
    tras: <Forma d="M28 74 C20 40 28 14 50 13 C72 14 80 40 72 74 Z" cor="#dba63f" />,
    frente: <><Forma d="M32 38 C32 24 42 19 52 19 C48 28 40 34 32 38 Z M52 19 C62 19 69 26 69 40 C62 36 55 29 52 19 Z" cor="#dba63f" luz="queda" /><Forma d="M28 25 C36 6 58 2 76 20 C62 18 44 20 28 25 Z" cor="#3e7d35" luz="queda" /><Forma d="M64 14 C68 4 78 0 86 0 C84 8 76 15 68 18 Z" cor="#c0221f" luz="queda" /></>,
  },
  { // roxo: vendedora de tecidos, véu e cabelo branco
    pele: '#9c6644', cabelo: '#ece6e2',
    tras: <Forma d="M27 78 C20 46 28 18 50 17 C72 18 80 46 73 78 Z" cor="#ece6e2" />,
    frente: <><Forma d="M31 40 C31 27 40 23 50 23 C47 31 40 37 31 40 Z M50 23 C60 23 69 28 69 40 C61 37 53 31 50 23 Z" cor="#ece6e2" luz="queda" /><Forma d="M33 25 L39 -2 H61 L67 25 C56 20 44 20 33 25 Z" cor="#6a3a90" luz="lado" /><path d="M35 17 C45 13 55 13 65 17" {...risco} stroke={OURO} strokeWidth="3.4" /></>,
  },
];

function Mercador({ indice, cor }: { indice: number; cor: string }) {
  const gente = GENTE[indice];
  return (
    <>
      {gente.tras}
      <Forma d="M12 122 C12 88 26 72 42 70 H58 C74 72 88 88 88 122 Z" cor={cor} />
      <Forma d="M42 60 H58 V71 C54 77 46 77 42 71 Z" cor={gente.pele} luz="queda" />
      <path d="M38 71 L50 88 L62 71 M50 88 V122 M24 92 C28 100 28 110 26 120 M76 92 C72 100 72 110 74 120" {...risco} stroke={OURO} strokeWidth="2.6" />
      <Forma d="M33 40 C32 22 68 22 67 40 C68 54 60 66 50 67 C40 66 32 54 33 40 Z" cor={gente.pele} luz="queda" />
      <path d="M38 38 C41 35 44 36 46 38 M54 38 C56 36 59 35 62 38" {...risco} stroke={gente.cabelo === '#ece6e2' ? TINTA : gente.cabelo} strokeWidth="2.4" />
      <circle cx="42.5" cy="43" r="2" fill={TINTA} /><circle cx="57.5" cy="43" r="2" fill={TINTA} />
      <path d="M50 43 C48 49 48 50 51 51" {...risco} stroke={TINTA} strokeOpacity="0.55" strokeWidth="1.5" />
      <path d="M43 56 C47 60 54 60 59 54" {...risco} stroke="#7a2a22" strokeWidth="2" />
      {gente.frente}
    </>
  );
}

// O fundo do tabuleiro: madeira na cor do jogador, fio dourado e a feira atrás do mercador.
function Feira({ cor }: { cor: string }) {
  const indice = Math.max(0, PLAYER_COLOR_PALETTE.indexOf(cor));
  return (
    <svg className="tabuleiro__arte" viewBox="0 0 270 134" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="270" height="134" rx="4" fill={cor} />
      <path d="M0 4 H270 M0 130 H270 M30 0 V9 M74 0 V9 M121 0 V9 M168 0 V9 M222 0 V9 M44 125 V134 M98 125 V134 M156 125 V134 M205 125 V134 M4 20 V120 M266 20 V120" stroke="#000" strokeOpacity="0.35" strokeWidth="1.4" />
      <rect x="9" y="9" width="252" height="116" fill="#a99db0" />
      <path d="M9 74 V40 H26 V30 H34 V40 H52 V22 H58 V14 H76 V22 H82 V52 H190 V28 H204 V18 H222 V28 H236 V44 H261 V76 Z" fill="#83788f" />
      <path d="M64 24 v6 M70 24 v6 M210 26 v6 M216 26 v6 M20 50 v6 M40 50 v6 M246 54 v6" stroke="#f0d89a" strokeWidth="2.4" />
      <path d="M9 72 H261 V125 H9 Z" fill="#6b5563" />
      <path d="M76 44 V125 M194 44 V125" stroke="#3d2618" strokeWidth="6" />
      <path d="M58 46 L84 16 H186 L212 46 Z" fill={cor} stroke={TINTA} strokeWidth="1.6" />
      <path d="M58 46 L84 16 H186 L212 46 Z" fill="url(#luz-queda)" />
      <path d="M84 46 L103 16 H120 L110 46 Z M160 46 L150 16 H167 L186 46 Z" fill="#f3e6c4" opacity="0.85" />
      <path d="M58 46 q8.5 10 17 0 q8.5 10 17 0 q8.5 10 17 0 q8.5 10 17 0 q8.5 10 17 0 q8.5 10 17 0 q8.5 10 17 0 q8.5 10 17 0 q9 10 18 0 Z" fill={cor} stroke={TINTA} strokeWidth="1.4" />
      <rect x="84" y="50" width="102" height="75" fill="#3b2a33" />
      <svg x="86" y="22" width="98" height="114" viewBox="0 -4 100 120" preserveAspectRatio="xMidYMin slice"><Mercador indice={indice} cor={cor} /></svg>
      <path d="M60 106 H210 V125 H60 Z" fill="#7a4d2a" stroke={TINTA} strokeWidth="1.6" />
      <path d="M60 106 H210 V125 H60 Z" fill="url(#luz-queda)" />
      <path d="M9 9 H92 C92 18 84 20 78 20 C80 34 72 38 72 60 C60 60 58 66 9 66 Z M261 9 H178 C178 18 186 20 192 20 C190 34 198 38 198 60 C210 60 212 66 261 66 Z M9 125 H72 C74 112 70 104 76 96 C68 90 74 74 62 68 H9 Z M261 125 H198 C196 112 200 104 194 96 C202 90 196 74 208 68 H261 Z" fill="#efe5cb" stroke={OURO} strokeWidth="2.4" />
      <rect x="9" y="9" width="252" height="116" fill="none" stroke={TINTA} strokeWidth="5" />
      <rect x="9" y="9" width="252" height="116" fill="none" stroke={OURO} strokeWidth="2.8" />
    </svg>
  );
}

interface Props {
  cor: string;
  dono: string;
  goods: Good[];
  coroas: Crown[];
  jogadorId: string;
  onAbrir: () => void;
}

const LUGARES = ['apple', 'cheese', 'chicken', 'bread'];

// O tabuleiro do mercador, como na caixa: cada mercadoria legal no seu canto, à vista de todos, e o
// contrabando no alto, virado para baixo. A coroa marca quem está na frente.
function Tabuleiro({ cor, dono, goods, coroas, jogadorId, onAbrir }: Props) {
  const contrabando = goods.filter((good) => good.type === 'illegal').length;
  const quantas = (id: string) => goods.filter((good) => good.id === id).length;
  const resumo = [...legalGoods.map((good) => `${good.name} ${quantas(good.id)}`), `contrabando ${contrabando}`].join(', ');
  return (
    <button type="button" className="tabuleiro" onClick={onAbrir} aria-label={`Barraca de ${dono}: ${resumo}`} title={`Barraca de ${dono}`}>
      <Feira cor={cor} />
      {LUGARES.map((id) => {
        const total = quantas(id);
        const coroa = coroas.find((item) => item.goodId === id);
        const titulo = coroa?.kings.includes(jogadorId) ? 'coroa' : coroa?.queens.includes(jogadorId) ? 'coroaRainha' : null;
        return (
          <span key={id} className={`tabuleiro__lugar tabuleiro__lugar--${id}${total > 0 ? ' tabuleiro__lugar--cheio' : ''}`} style={{ '--pilha': Math.min(total, 5) - 1 } as React.CSSProperties} title={`${findGoodById(id)?.name}: ${total}`}>
            {total === 0 && <svg className="tabuleiro__trevo" viewBox="0 0 100 100"><path d={TREVO} fill="#f8f0db" stroke={OURO} strokeWidth="7" /></svg>}
            <GoodIcon goodId={id} />
            {total > 0 && <b>{total}</b>}
            {titulo && <Icone nome={titulo} className="tabuleiro__coroa" />}
          </span>
        );
      })}
      <span className={`tabuleiro__lugar tabuleiro__lugar--contrabando${contrabando > 0 ? ' tabuleiro__lugar--cheio' : ''}`} style={{ '--pilha': Math.min(contrabando, 5) - 1 } as React.CSSProperties} title={`Contrabando: ${contrabando}`}>
        {contrabando > 0 ? <><CardBack /><b>{contrabando}</b></> : <><svg className="tabuleiro__trevo" viewBox="0 0 100 100"><path d={TREVO} fill="#f8f0db" stroke={OURO} strokeWidth="7" /></svg><GoodIcon goodId="illicit" /></>}
      </span>
    </button>
  );
}

export default Tabuleiro;
