import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { TINTA } from '../pintura';
import { tocar } from '../../som';
import { ALTURA, LARGURA, acenderFogo, type Fogo } from './fogo';

const CINZAS = ['#7d756b', '#6a635b', '#8b8277'];

function Pedra({ x, y, rx, ry, cor }: { x: number; y: number; rx: number; ry: number; cor: string }) {
  return (
    <>
      <ellipse cx={x} cy={y + 4} rx={rx + 2} ry={ry} fill="#000" opacity="0.45" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={cor} stroke={TINTA} strokeWidth="2" />
      <path d={`M${x - rx * 0.6} ${y - ry * 0.45}Q${x} ${y - ry * 1.02} ${x + rx * 0.55} ${y - ry * 0.5}`} fill="none" stroke="#ffc27a" strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

// Pedaço da roda de pedras, em graus.
function Pedras({ de, ate, vaos }: { de: number; ate: number; vaos: number }) {
  return (
    <>
      {Array.from({ length: vaos + 1 }, (_, i) => {
        const angulo = ((de + ((ate - de) * i) / vaos) * Math.PI) / 180;
        return <Pedra key={i} x={210 + Math.cos(angulo) * 176} y={58 + Math.sin(angulo) * 34} rx={21 + ((i * 7) % 5)} ry={12.5 + ((i * 3) % 4)} cor={CINZAS[i % 3]} />;
      })}
    </>
  );
}

function Tora({ x, y, comprimento, giro, cor }: { x: number; y: number; comprimento: number; giro: number; cor: string }) {
  const m = comprimento / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <rect x={-m} y="-10" width={comprimento} height="20" rx="9" fill={cor} stroke={TINTA} strokeWidth="2" />
      <path d={`M${14 - m} -4H${m - 24}M${26 - m} 3H${m - 34}`} stroke="#000" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
      <path d={`M${10 - m} -7H${m - 18}`} stroke="#ffb65c" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx={m - 5} rx="7" ry="10" fill="#d9a566" stroke={TINTA} strokeWidth="2" />
      <ellipse cx={m - 5} rx="3.4" ry="5" fill="none" stroke="#8a5a2c" strokeWidth="1.6" />
    </g>
  );
}

// Onde cada carta cai: em leque no meio das chamas, mais juntas quanto mais cartas.
function lugarNoFogo(indice: number, total: number) {
  const p = indice - (total - 1) / 2;
  return { x: LARGURA / 2 + p * Math.min(66, 210 / total), y: 125 + Math.abs(p) * 5, giro: p * 9 + (indice % 2 ? 3 : -3) };
}

export function estiloNoFogo(indice: number, total: number): CSSProperties {
  const { x, y, giro } = lugarNoFogo(indice, total);
  return { left: `${(x / LARGURA) * 100}%`, top: `${(y / ALTURA) * 100}%`, rotate: `${giro}deg` };
}

interface Props {
  quantas: number;
  queimando: boolean;
  onQueimou: () => void;
  // As cartas, cada uma num .card-slot, na ordem em que foram jogadas.
  children: ReactNode;
}

function Fogueira({ quantas, queimando, onQueimou, children }: Props) {
  const donoRef = useRef<HTMLSpanElement>(null);
  const fogoRef = useRef<Fogo | null>(null);
  const anteriorRef = useRef(quantas);

  useEffect(() => {
    const fogo = acenderFogo(donoRef.current!, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    fogoRef.current = fogo;
    return fogo.apagar;
  }, []);

  useEffect(() => {
    if (quantas > anteriorRef.current) fogoRef.current?.atear();
    anteriorRef.current = quantas;
  }, [quantas]);

  useEffect(() => {
    if (!queimando) return undefined;
    const cartas = [...donoRef.current!.querySelectorAll<HTMLElement>('.card-slot')];
    const dura = fogoRef.current!.queimar(cartas.map((elemento, i) => ({ elemento, ...lugarNoFogo(i, cartas.length) })));
    tocar('queimar', cartas.length);
    const id = window.setTimeout(onQueimou, dura);
    return () => {
      window.clearTimeout(id);
      fogoRef.current?.parar();
      cartas.forEach((carta) => {
        carta.style.visibility = '';
        carta.classList.remove('card-slot--sumindo');
      });
    };
    // onQueimou muda a cada desenho da tela; a queima é uma só.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queimando]);

  return (
    <span className="fogueira" ref={donoRef}>
      <span className="fogueira__clarao" />
      {/* Só aparece onde o navegador não consegue animar as chamas. */}
      <svg className="fogueira__reserva" viewBox="0 0 353 250" aria-hidden="true">
        <path d="M58 200C40 150 74 128 76 88C100 104 104 122 112 132C116 84 150 58 158 12C194 44 200 86 214 112C224 96 226 82 224 62C262 92 262 122 270 138C280 130 284 120 284 110C308 140 306 176 296 200Z" fill="#d4330d" stroke={TINTA} strokeWidth="2" />
        <path d="M84 200C72 166 98 150 102 128C122 146 124 156 130 160C134 124 160 100 164 66C190 96 194 128 206 146C216 136 220 128 220 116C246 144 244 154 250 164C262 176 268 188 266 200Z" fill="#f57014" />
        <path d="M116 200C108 178 126 170 130 156C142 166 146 172 150 176C154 150 168 138 172 118C188 140 190 158 200 172C208 166 212 160 212 152C230 170 236 186 232 200Z" fill="#ffc23a" />
      </svg>
      <svg className="fogueira__lenha" viewBox="0 0 420 120" aria-hidden="true">
        <Pedras de={200} ate={340} vaos={6} />
        <ellipse cx="210" cy="58" rx="160" ry="27" fill="#1a0d07" />
        <ellipse cx="210" cy="60" rx="128" ry="17" fill="#c8430f" />
        <ellipse cx="210" cy="60" rx="86" ry="10" fill="#ffb23e" />
        <Tora x={165} y={58} comprimento={190} giro={14} cor="#6b3f1f" />
        <Tora x={262} y={56} comprimento={185} giro={-15} cor="#5a3318" />
      </svg>
      <span className="fogueira__cartas">{children}</span>
      <svg className="fogueira__pedras" viewBox="0 0 420 120" aria-hidden="true">
        <Tora x={212} y={76} comprimento={170} giro={3} cor="#744722" />
        <Pedras de={-6} ate={186} vaos={10} />
      </svg>
    </span>
  );
}

export default Fogueira;
