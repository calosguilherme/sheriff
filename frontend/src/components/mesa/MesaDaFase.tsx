import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from 'react';
import Bolsa from './Bolsa';
import Baralho from './Baralho';
import { Moedas } from './Moedas';
import Tabuleiro from './Tabuleiro';
import { XerifeEmPe } from './Xerife';
import Icone from '../Icone';
import GoodCard from '../GoodCard';
import GoodIcon from '../goodIcons';
import IconPopover from '../IconPopover';
import SheriffActionsReminder from '../SheriffActionsReminder';
import type { Balao } from '../../hooks/useMesa';
import type { Good, InspectionActionPayload, MatchAction, Player, Room } from '../../../../shared/game/types.js';
import { findSeenGood } from '../../../../shared/game/rules.ts';
import { publicCrowns } from '../../../../shared/game/highlights.ts';
import { TABLE_REACTIONS } from '../../../../shared/game/reactions.ts';
import { aggregateGoodsForDisplay } from '../../utils/aggregateGoods';
import { quantos } from '../../utils/quantidade';

// O que toda fase precisa para desenhar a mesma mesa.
export interface ContextoDaMesa {
  room: Room;
  viewerPlayerId: string;
  presentes: string[] | null;
  baloes: Balao[];
  onReagir: (reaction: string) => void;
  // Moedas e barracas que já podem aparecer: enquanto uma bolsa é aberta, ficam as de antes.
  placar: Player[];
  onVerBarraca: (playerId: string) => void;
}

interface Props {
  mesa: ContextoDaMesa;
  titulo: string;
  legenda?: ReactNode;
  // Ações já mostradas à mesa; as que ainda estão sendo reveladas ficam de fora.
  acoes: MatchAction[];
  nota: (player: Player) => string;
  // Bolsa que está no centro: o lugar dela fica vazio.
  alvoId?: string;
  // Mostra a própria bolsa no centro enquanto se espera pelos outros.
  minhaBolsaNoCentro?: boolean;
  podePegar?: (player: Player) => boolean;
  onPegar?: (playerId: string) => void;
  aperto?: boolean;
  comFalas?: boolean;
  centro?: ReactNode;
  // Troca o tapete por um destino de cartas (a bolsa ou o fogo).
  tapete?: ReactNode;
  children?: ReactNode;
}

export const COR_PADRAO = '#a9835a';
// Raios da mesa em % da área, para os lugares acompanharem qualquer tamanho de tela.
const RAIO_X = 39;
const RAIO_Y = 36;

export function posicaoNaMesa(indice: number, total: number) {
  const angulo = (indice * 2 * Math.PI) / total - Math.PI / 2;
  return { x: RAIO_X * Math.cos(angulo), y: RAIO_Y * Math.sin(angulo) };
}

// O Xerife fica sempre no alto, para todos saberem para onde olhar. Quem está vendo senta embaixo, junto da
// própria mão de cartas, e os outros seguem a ordem da sala.
export function emVoltaDaMesa(players: Player[], sheriffId: string, viewerPlayerId: string): Player[] {
  const inicio = Math.max(0, players.findIndex((player) => player.id === sheriffId));
  const roda = [...players.slice(inicio), ...players.slice(0, inicio)];
  const eu = roda.findIndex((player) => player.id === viewerPlayerId);
  if (eu > 0) roda.splice(Math.floor(players.length / 2), 0, ...roda.splice(eu, 1));
  return roda;
}

export function declaracaoDe(player: Player): string {
  if (!player.declaration) return '';
  return quantos(player.declaration.quantity, player.declaration.declaredGoodId);
}

// O servidor conta só quantas cartas há nas pilhas, nunca quais.
const quantasNaPilha = (pilha: unknown): number => (pilha as { count?: number }).count ?? 0;

const payloadDe = (acao: MatchAction) => acao.payload as unknown as InspectionActionPayload;

function Resumo({ goods, revelarIlicitos }: { goods: Good[]; revelarIlicitos: boolean }) {
  return (
    <>
      {aggregateGoodsForDisplay(goods, revelarIlicitos).map((grupo) => (
        <span key={grupo.key} className="espiar__item">
          {grupo.goodId ? <GoodIcon goodId={grupo.goodId} style={{ width: '1.3rem', height: '1.3rem' }} /> : <Icone nome="contrabando" />}
          {grupo.name} ×{grupo.count}
        </span>
      ))}
    </>
  );
}

function MesaDaFase(props: Props) {
  const { mesa, acoes, nota, alvoId, podePegar, onPegar } = props;
  const { room, viewerPlayerId, presentes, baloes } = mesa;
  const match = room.currentMatch!;
  const [espiadoId, setEspiadoId] = useState<string | null>(null);
  const [lembreteDe, setLembreteDe] = useState<string | null>(null);
  const estrelasRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const lugares = emVoltaDaMesa(room.players, match.sheriffIds[0], viewerPlayerId);
  const souXerife = match.sheriffIds.includes(viewerPlayerId);
  const eu = room.players.find((player) => player.id === viewerPlayerId);
  const resultados = acoes.filter((acao) => acao.round === match.round && (acao.type === 'inspect' || acao.type === 'pass'));
  const resultadoDe = (player: Player) => resultados.find((acao) => acao.playerId === player.id);
  const centroId = props.minhaBolsaNoCentro ? viewerPlayerId : alvoId;
  const coroas = publicCrowns(mesa.placar);

  // Quem pode ver o quê: a própria bolsa só o dono; a dos outros só depois de aberta pelo Xerife.
  const conteudoAoEspiar = (player: Player): ReactNode => {
    if (match.sheriffIds.includes(player.id)) {
      const pagos = resultados.map(payloadDe).filter((payload) => payload.bribeAccepted && payload.bribeSettlement);
      const ouro = pagos.reduce((soma, payload) => soma + (payload.bribeSettlement?.gold ?? 0), 0);
      const cartas = pagos
        .flatMap((payload) => [...(payload.bribeSettlement?.deliveredStallGoodIds ?? []), ...(payload.bribeSettlement?.deliveredBagGoodIds ?? [])])
        .map(findSeenGood)
        .filter((good): good is Good => Boolean(good));
      if (ouro === 0 && cartas.length === 0) return null;
      return (
        <>
          <strong>Suborno recebido na rodada</strong>
          {ouro > 0 && <span className="moedas">{ouro} moedas</span>}
          <Resumo goods={cartas} revelarIlicitos={souXerife} />
        </>
      );
    }
    if (player.id === viewerPlayerId) {
      if (!Array.isArray(player.bag) || player.bag.length === 0) return null;
      return (
        <>
          <strong>Só você vê</strong>
          <span className="espiar__cartas">
            {player.bag.map((good, indice) => <GoodCard key={indice} good={good} small />)}
          </span>
        </>
      );
    }
    const resultado = resultadoDe(player);
    if (resultado?.type !== 'inspect') return null;
    return (
      <>
        <strong>Estava na bolsa</strong>
        <Resumo goods={[...payloadDe(resultado).toStall, ...payloadDe(resultado).confiscated]} revelarIlicitos={false} />
      </>
    );
  };

  // Mouse: basta passar por cima. Toque e teclado: um toque mostra, outro esconde.
  const aoEspiar = (id: string) => ({
    onPointerEnter: (evento: PointerEvent) => evento.pointerType === 'mouse' && setEspiadoId(id),
    onPointerLeave: (evento: PointerEvent) => evento.pointerType === 'mouse' && setEspiadoId(null),
    onClick: (evento: MouseEvent) => {
      if ((evento.nativeEvent as globalThis.PointerEvent).pointerType !== 'mouse') setEspiadoId((atual) => (atual === id ? null : id));
    },
  });

  const espiado = lugares.find((player) => player.id === espiadoId);
  const espiando = espiado && conteudoAoEspiar(espiado);

  const peca = (player: Player) => {
    const foraDoLugar = player.id === centroId;
    if (match.sheriffIds.includes(player.id)) {
      const espiar = aoEspiar(player.id);
      return (
        <button
          ref={(elemento) => { if (elemento) estrelasRef.current.set(player.id, elemento); }}
          type="button"
          className="lugar__peca lugar__peca--ver lugar__peca--xerife"
          onPointerEnter={espiar.onPointerEnter}
          onPointerLeave={espiar.onPointerLeave}
          onClick={() => setLembreteDe(player.id)}
          aria-label={`${player.name}: ver o que ${match.isSixPlayerVariant ? 'o Fiscal' : 'o Xerife'} pode fazer`}
        >
          <XerifeEmPe fiscal={match.isSixPlayerVariant} />
        </button>
      );
    }
    // Bolsa que o Xerife largou sem abrir: volta ao lugar com os botões do jeito que ficaram.
    const largada = (!resultadoDe(player) && match.looseStuds?.[player.id]) || 0;
    const estado = largada ? `, ${largada} de 3 botões abertos` : '';
    const bolsa = <Bolsa cor={player.color ?? COR_PADRAO} abertos={resultadoDe(player)?.type === 'inspect' ? 3 : largada} />;
    const classe = `lugar__peca${foraDoLugar ? ' lugar__peca--fora' : ''}${largada ? ' lugar__peca--largada' : ''}`;
    if (podePegar?.(player)) {
      return (
        <button type="button" className={`${classe} lugar__peca--pegar`} disabled={foraDoLugar} onClick={() => onPegar?.(player.id)} aria-label={`Pegar a bolsa de ${player.name}${estado}`}>
          {bolsa}
        </button>
      );
    }
    if (conteudoAoEspiar(player)) {
      return (
        <button type="button" className={`${classe} lugar__peca--ver`} {...aoEspiar(player.id)} aria-label={`Ver a bolsa de ${player.name}${estado}`}>
          {bolsa}
        </button>
      );
    }
    return <span className={classe} {...(largada ? { role: 'img', 'aria-label': `Bolsa de ${player.name}${estado}` } : {})}>{bolsa}</span>;
  };

  return (
    <section className="mesa" aria-label={props.titulo}>
      <div className={`mesa__tampo${props.aperto ? ' mesa__tampo--aperto' : ''}`}>
        {props.tapete ?? <div className="mesa__tapete" />}
        {lugares.map((player, indice) => {
          const { x, y } = posicaoNaMesa(indice, lugares.length);
          const balao = baloes.find((item) => item.playerId === player.id);
          const noPlacar = mesa.placar.find((item) => item.id === player.id) ?? player;
          const ausente = presentes !== null && !player.isBot && !presentes.includes(player.id);
          return (
            // Cada um tem o seu canto: o tabuleiro, a bolsa do lado de dentro da mesa, as moedas e o nome.
            <div key={player.id} className={`lugar${Math.abs(x) < 1 ? ' lugar--deitado' : ''}${indice === 0 ? ' lugar--alto' : ''}${x > 1 ? ' lugar--direita' : x < -1 ? ' lugar--esquerda' : ''}${ausente ? ' lugar--ausente' : ''}`} style={{ left: `clamp(var(--meio-lugar), ${50 + x}%, 100% - var(--meio-lugar))`, top: `clamp(var(--meia-altura), ${50 + y}%, 100% - var(--meia-altura))` }}>
              {balao && <span key={balao.chave} className="balao">{balao.texto ?? TABLE_REACTIONS[balao.reaction]}</span>}
              <Tabuleiro cor={player.color ?? COR_PADRAO} dono={player.name} goods={noPlacar.stall} coroas={coroas} jogadorId={player.id} onAbrir={() => mesa.onVerBarraca(player.id)} />
              {peca(player)}
              <Moedas total={noPlacar.coins} />
              <button type="button" className="lugar__nome" style={{ borderColor: player.color }} onClick={() => mesa.onVerBarraca(player.id)} title={`Ver a barraca de ${player.name}`}>
                <span className="lugar__quem">
                  {player.name}
                  {player.isBot && ' (Bot)'}
                  {player.id === viewerPlayerId && <small> você</small>}
                  {ausente && <small> (caiu)</small>}
                </span>
                <span className="lugar__ouro"><Icone nome="moeda" />{noPlacar.coins}</span>
              </button>
              <span className="lugar__nota">
                {match.sheriffIds.includes(player.id) ? (match.isSixPlayerVariant ? 'Fiscal' : 'Xerife') : nota(player)}
              </span>
            </div>
          );
        })}
        {!props.tapete && <Baralho baralho={quantasNaPilha(match.deck)} descarte={quantasNaPilha(match.discard)} aoLado={Boolean(centroId)} />}
        <div className="mesa__centro">
          {props.minhaBolsaNoCentro && eu && (
            <button type="button" className="mesa__bolsa mesa__bolsa--minha" {...aoEspiar(eu.id)} aria-label="Ver a sua bolsa">
              <Bolsa cor={eu.color ?? COR_PADRAO} />
            </button>
          )}
          {props.centro}
        </div>
        {espiando && <div className="espiar" role="status">{espiando}</div>}
      </div>

      {props.legenda && <p className="mesa__legenda" role="status">{props.legenda}</p>}

      {props.comFalas && (
        <div className="falas" role="group" aria-label="Falar na mesa">
          {Object.entries(TABLE_REACTIONS).map(([chave, texto]) => (
            <button key={chave} type="button" className="falas__botao" onClick={() => mesa.onReagir(chave)}>
              {texto}
            </button>
          ))}
        </div>
      )}
      {props.children}

      {lembreteDe && (
        <IconPopover anchorRef={{ current: estrelasRef.current.get(lembreteDe) ?? null }} onClose={() => setLembreteDe(null)}>
          <SheriffActionsReminder isSixPlayerVariant={match.isSixPlayerVariant} />
        </IconPopover>
      )}
    </section>
  );
}

export default MesaDaFase;
