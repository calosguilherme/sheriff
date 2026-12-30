import type { Bribe, Declaration, Good, InspectionActionPayload, MatchAction, Player } from '../../../shared/game/types.ts';
import { findGoodById, legalGoods } from '../../../shared/game/rules.ts';

// Como um bot pensa. Ele joga com a mesma informação de uma pessoa: o que foi declarado, o que foi
// oferecido e o que a mesa já viu. Nenhuma função que decide sobre a bolsa de alguém recebe a bolsa.

// O que cada carta errada costuma render de multa, e que parte da bolsa costuma ser mentira.
const MULTA_MEDIA = 3.5;
const PARTE_MENTIROSA = 0.6;
const MULTA_POR_ENGANO = 2;
// Quanto o bot acredita numa promessa "da bolsa", que pode ser blefe.
const FE_NA_PROMESSA = 0.35;
const CHANCE_DE_ARRISCAR = 0.25;

export type OQueSeSabe = Pick<Player, 'id' | 'declaration' | 'bribe'>;

const limitar = (valor: number, minimo: number, maximo: number) => Math.min(maximo, Math.max(minimo, valor));
const payloadDe = (acao: MatchAction) => acao.payload as unknown as InspectionActionPayload;

// De 0 a 1. Quem já foi pego pesa mais; quem abriu a bolsa e era verdade pesa menos.
export function suspeita({ id, declaration, bribe }: OQueSeSabe, historico: MatchAction[]): number {
  const abertas = historico.filter((acao) => acao.type === 'inspect' && acao.playerId === id);
  const mentiras = abertas.filter((acao) => payloadDe(acao).honest === false).length;
  const fama = (mentiras + 0.9) / (abertas.length + 2);
  const quantidade = ((declaration?.quantity ?? 3) - 3) * 0.05;
  return limitar(fama + quantidade + (bribe ? 0.1 : 0), 0.1, 0.9);
}

// Moedas que o bot espera ganhar (ou perder, se negativo) abrindo a bolsa.
export function ganhoEmAbrir(mercador: OQueSeSabe, historico: MatchAction[]): number {
  const quantidade = mercador.declaration?.quantity ?? 0;
  const chance = suspeita(mercador, historico);
  return chance * quantidade * PARTE_MENTIROSA * MULTA_MEDIA - (1 - chance) * quantidade * MULTA_POR_ENGANO;
}

export function valorDaOferta({ id, bribe }: { id: string; bribe?: Bribe }, historico: MatchAction[]): number {
  if (!bribe) return 0;
  const valor = (ids: string[] = []) => ids.reduce((soma, goodId) => soma + (findGoodById(goodId)?.value ?? 0), 0);
  const jaBlefou = historico.some(
    (acao) => acao.playerId === id && acao.type === 'pass' && (payloadDe(acao).bribeSettlement?.unfulfilledBagPromiseGoodIds?.length ?? 0) > 0,
  );
  return (bribe.gold ?? 0) + valor(bribe.goodIds) + (jaBlefou ? 0 : FE_NA_PROMESSA * valor(bribe.bagPromiseGoodIds));
}

export function pickBotDeclaration(bot: Player): Declaration {
  const maisComum = legalGoods
    .map((good) => ({ id: good.id, quantas: bot.bag.filter((carta) => carta.id === good.id).length }))
    .sort((a, b) => b.quantas - a.quantas)[0];
  return { quantity: bot.bag.length, declaredGoodId: maisComum.id };
}

// O melhor conjunto de uma mercadoria legal só, que pode ser declarado sem mentir. De vez em quando um
// contrabando vai junto, para o bot não ser sempre honesto; quem só deixou o tempo acabar não arrisca.
export function pickBotBag(bot: Player, sorteio: () => number = Math.random): string[] {
  const valor = (cartas: Good[]) => cartas.reduce((soma, carta) => soma + carta.value, 0);
  const conjuntos = legalGoods.map((good) => bot.hand.filter((carta) => carta.id === good.id).slice(0, 5));
  const melhor = conjuntos.sort((a, b) => valor(b) - valor(a))[0];
  const contrabando = bot.hand.filter((carta) => carta.type === 'illegal').sort((a, b) => a.value - b.value);
  if (melhor.length === 0) return contrabando.slice(0, 1).map((carta) => carta.id);
  const arrisca = bot.isBot && melhor.length < 5 && contrabando.length > 0 && sorteio() < CHANCE_DE_ARRISCAR;
  return [...melhor, ...(arrisca ? [contrabando[contrabando.length - 1]] : [])].map((carta) => carta.id);
}
