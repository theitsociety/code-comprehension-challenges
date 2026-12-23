/** One shopping list for several recipes: the same ingredient is added up across recipes. */

import type { Recipe } from './recipes.ts';
import { pretty, toBase, type BaseUnit } from './units.ts';

interface Total {
  name: string;
  amount: number;
  baseUnit: BaseUnit;
}

export function shoppingList(recipes: Recipe[]): string[] {
  const totals = new Map<string, Total>(); // key: lower-case name and base unit, e.g. "butter ml"
  for (const recipe of recipes) {
    for (const item of recipe.ingredients) {
      const [amount, baseUnit] = toBase(item.quantity, item.unit);
      const name = item.name.toLowerCase();
      const key = `${name} ${baseUnit}`;
      const soFar = totals.get(key)?.amount ?? 0;
      totals.set(key, { name, amount: soFar + amount, baseUnit });
    }
  }
  return [...totals.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, total]) => `${pretty(total.amount, total.baseUnit).padStart(8)}  ${total.name}`);
}
