import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Bolsa from './Bolsa';
import MesaDaFase, { COR_PADRAO, declaracaoDe, emVoltaDaMesa, posicaoNaMesa, type ContextoDaMesa } from './MesaDaFase';
import OfertaDoMercador from './OfertaDoMercador';
import PainelDoXerife from './PainelDoXerife';
import Revelacao from './Revelacao';
import RoundEndPanel from '../RoundEndPanel';
import { chaveDaAcao } from '../../hooks/useRevelacoes';
import type { InspectionActionPayload, MatchAction, Player } from '../../../../shared/game/types.js';
import { tocar } from '../../som';
import { enviar } from '../../utils/api';

interface Props {
  mesa: ContextoDaMesa;
  revelacao?: MatchAction;
  acoes: MatchAction[];
  onRevelacaoFim: () => void;
  onAction: () => void;
  onAdvanceRound: () => void;
}

const AVISO_DE_TROCA_MS = 3500;

function Fiscalizacao({ mesa, revelacao, acoes, onRevelacaoFim, onAction, onAdvanceRound }: Props) {
  const { room, viewerPlayerId } = mesa;
  const match = room.currentMatch!;
  const [erro, setErro] = useState<string | null>(null);

  const eu = room.players.find((player) => player.id === viewerPlayerId)!;
  const souXerife = match.sheriffIds.includes(viewerPlayerId);
  const xerifes = room.players.filter((player) => match.sheriffIds.includes(player.id));
  const nomeDoXerife = xerifes.map((player) => player.name).join(' e ');
  const parceiro = xerifes.find((player) => player.id !== viewerPlayerId);

  const naMao = match.bagInHand;
  const alvoId = revelacao?.playerId ?? naMao?.targetPlayerId;
  const alvo = room.players.find((player) => player.id === alvoId);
  const botoes = naMao?.openStuds ?? 0;
  const minhaVez = !revelacao && naMao?.targetPlayerId === viewerPlayerId;
  const decidida = (playerId: string) => room.players.find((player) => player.id === playerId)?.isReady ?? true;

  // Largar uma bolsa sem decidir e pegar outra é jogada: a mesa inteira precisa perceber.
  const [troca, setTroca] = useState<{ de: string; para: string } | null>(null);

  // Sons do que acontece na mesa, para todos.
  const anteriorRef = useRef(naMao);
  useEffect(() => {
    const anterior = anteriorRef.current;
    anteriorRef.current = naMao;
    if (!naMao) return;
    if (anterior?.targetPlayerId !== naMao.targetPlayerId) {
      if (anterior && !decidida(anterior.targetPlayerId)) {
        tocar('largar');
        setTroca({ de: anterior.targetPlayerId, para: naMao.targetPlayerId });
      } else tocar('pano');
    }
    else if (naMao.openStuds > anterior.openStuds) {
      tocar('botao', naMao.openStuds);
      if (naMao.targetPlayerId === viewerPlayerId) navigator.vibrate?.(30);
    } else if (naMao.openStuds < anterior.openStuds) tocar('fechar');
  }, [naMao, viewerPlayerId]);

  useEffect(() => {
    if (!troca) return;
    const id = window.setTimeout(() => setTroca(null), AVISO_DE_TROCA_MS);
    return () => window.clearTimeout(id);
  }, [troca]);

  const ofertaVista = JSON.stringify([alvo?.bribe?.gold, alvo?.demand]);
  const ofertaRef = useRef({ alvoId, ofertaVista });
  useEffect(() => {
    const anterior = ofertaRef.current;
    ofertaRef.current = { alvoId, ofertaVista };
    if (alvoId && !revelacao && anterior.alvoId === alvoId && anterior.ofertaVista !== ofertaVista) tocar('moeda', 3);
  }, [alvoId, ofertaVista, revelacao]);

  const agir = async (caminho: string, corpo: Record<string, unknown>) => {
    setErro(await enviar(`/${room.id}/${caminho}`, corpo));
    onAction();
  };
  // Sem dizer os botões, a bolsa volta para a mão do jeito que foi largada.
  const mexer = (targetPlayerId: string, openStuds?: 0 | 1 | 2) =>
    agir('bag-in-hand', { targetPlayerId, openStuds });
  const decidir = (targetPlayerId: string, decision: 'inspect' | 'letPass', acceptBribe: boolean) =>
    match.isSixPlayerVariant
      ? agir('fiscal-decision', { targetPlayerId, decision, acceptBribe })
      : agir('inspection', { targetPlayerId, decision, acceptBribe });

  const nota = (player: Player) => {
    const resultado = acoes.find(
      (acao) => acao.round === match.round && acao.playerId === player.id && (acao.type === 'inspect' || acao.type === 'pass'),
    );
    if (!resultado) return declaracaoDe(player);
    if (resultado.type === 'pass') return 'passou fechada';
    return (resultado.payload as unknown as InspectionActionPayload).honest ? 'era verdade' : 'era mentira';
  };

  const bolsaDe = (playerId: string, curta = false) =>
    playerId === viewerPlayerId ? (curta ? 'a sua' : 'a sua bolsa') : `${curta ? 'a' : 'a bolsa'} de ${room.players.find((player) => player.id === playerId)?.name}`;
  const avisoDaTroca = () => {
    if (!troca || troca.para !== naMao?.targetPlayerId) return null;
    const varios = xerifes.length > 1;
    const quem = varios ? 'Os Fiscais' : souXerife ? 'Você' : nomeDoXerife;
    return `${quem} ${varios ? 'largaram' : 'largou'} ${bolsaDe(troca.de)} e ${varios ? 'pegaram' : 'pegou'} ${bolsaDe(troca.para, true)}.`;
  };

  const legenda = () => {
    const aviso = avisoDaTroca();
    if (aviso) return <strong key={`${troca!.de}>${troca!.para}`} className="mesa__troca">{aviso}</strong>;
    if (!alvo) return souXerife ? 'Pegue uma bolsa da mesa.' : `${nomeDoXerife} ${xerifes.length > 1 ? 'estão' : 'está'} escolhendo uma bolsa.`;
    if (botoes === 0) return `${alvo.name} jura que ${alvo.declaration?.quantity === 1 ? 'é' : 'são'} ${declaracaoDe(alvo)}.`;
    return minhaVez ? `${botoes} de 3 botões abertos. Ainda dá tempo de oferecer.` : `${botoes} de 3 botões abertos.`;
  };

  const lugares = emVoltaDaMesa(room.players, match.sheriffIds[0], viewerPlayerId);
  const origem = posicaoNaMesa(Math.max(0, lugares.findIndex((player) => player.id === alvoId)), lugares.length);

  return (
    <MesaDaFase
      mesa={mesa}
      titulo="Fiscalização"
      legenda={!revelacao && match.phase === 'inspection' ? legenda() : undefined}
      acoes={acoes}
      nota={nota}
      alvoId={alvoId}
      podePegar={(player) =>
        souXerife && !revelacao && match.phase === 'inspection' && !match.sheriffIds.includes(player.id) && !player.isReady && Boolean(player.declaration)
      }
      onPegar={(playerId) => mexer(playerId)}
      aperto={minhaVez && botoes > 0}
      comFalas
      centro={
        <>
          {alvo && (
            <div
              key={alvo.id}
              className={`mesa__bolsa mesa__bolsa--${revelacao ? (revelacao.type === 'inspect' ? 'aberta' : 'devolvida') : botoes}`}
              style={{ '--de-x': origem.x, '--de-y': origem.y } as CSSProperties}
            >
              <Bolsa cor={alvo.color ?? COR_PADRAO} abertos={revelacao ? (revelacao.type === 'inspect' ? 3 : 0) : botoes} />
            </div>
          )}
          {revelacao && (
            <Revelacao key={chaveDaAcao(revelacao)} acao={revelacao} players={room.players} viewerPlayerId={viewerPlayerId} onFim={onRevelacaoFim} />
          )}
        </>
      }
    >
      {erro && <p className="erro-mesa" role="alert">{erro}</p>}

      {!revelacao && match.phase === 'roundEnd' && <RoundEndPanel phaseDeadline={match.phaseDeadline} onAdvanceRound={onAdvanceRound} />}
      {!revelacao && match.phase === 'inspection' && souXerife && alvo && (
        <PainelDoXerife
          key={alvo.id}
          target={alvo}
          openStuds={botoes}
          temOutras={room.players.some((player) => player.id !== alvo.id && !match.sheriffIds.includes(player.id) && !player.isReady && player.declaration)}
          ownStance={match.pendingFiscalDecisions?.[alvo.id]?.[viewerPlayerId]}
          partnerStance={parceiro && match.pendingFiscalDecisions?.[alvo.id]?.[parceiro.id]}
          partnerName={parceiro?.name}
          onStuds={(openStuds) => mexer(alvo.id, openStuds)}
          onDemand={(gold) => agir('demand', { targetPlayerId: alvo.id, gold })}
          onDecide={(decision, acceptBribe) => decidir(alvo.id, decision, acceptBribe)}
        />
      )}
      {!revelacao && match.phase === 'inspection' && !souXerife && !eu.isReady && (
        <OfertaDoMercador roomId={room.id} player={eu} botoesLargados={match.looseStuds?.[viewerPlayerId]} settings={room.settings} sheriffNames={xerifes.map((player) => player.name)} onAction={onAction} />
      )}
    </MesaDaFase>
  );
}

export default Fiscalizacao;
