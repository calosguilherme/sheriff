import type { Good } from '../../../shared/game/types.js';

export interface GoodGroup {
  key: string;
  name: string;
  count: number;
  goodId?: string;
}

const ILLICIT_KEY = 'illicit';

export function aggregateGoodsForDisplay(goods: Good[], revealIllicitNames: boolean): GoodGroup[] {
  const order: string[] = [];
  const byKey = new Map<string, GoodGroup>();
  let illicitCount = 0;

  goods.forEach((good) => {
    if (good.type === 'illegal' && !revealIllicitNames) {
      illicitCount += 1;
      return;
    }
    const existing = byKey.get(good.id);
    if (existing) {
      existing.count += 1;
    } else {
      byKey.set(good.id, { key: good.id, name: good.name, count: 1, goodId: good.id });
      order.push(good.id);
    }
  });

  const groups = order.map((id) => byKey.get(id)!);
  if (illicitCount > 0) {
    groups.push({ key: ILLICIT_KEY, name: 'Ilícitos', count: illicitCount });
  }
  return groups;
}
