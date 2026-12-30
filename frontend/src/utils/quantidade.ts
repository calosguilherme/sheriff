import { findGoodById } from '../../../shared/game/rules.ts';

const PLURAIS: Record<string, string> = { apple: 'Maçãs', cheese: 'Queijos', bread: 'Pães', chicken: 'Galinhas' };

// "1 Pão", "3 Pães". Só as mercadorias legais podem ser declaradas, então só elas precisam de plural.
export function quantos(quantidade: number, goodId: string): string {
  const nome = findGoodById(goodId)?.name ?? '?';
  return `${quantidade} ${quantidade === 1 ? nome : PLURAIS[goodId] ?? nome}`;
}
