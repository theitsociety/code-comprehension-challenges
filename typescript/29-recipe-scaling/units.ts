/** Kitchen units. Everything is converted to grams, millilitres or pieces before adding up. */

export type BaseUnit = 'g' | 'ml' | 'pc';
export type Unit = BaseUnit | 'kg' | 'l' | 'tsp' | 'tbsp' | 'cup';

const TO_BASE: Record<Unit, [baseUnit: BaseUnit, factor: number]> = {
  g: ['g', 1], kg: ['g', 1000],
  ml: ['ml', 1], l: ['ml', 1000], tsp: ['ml', 5], tbsp: ['ml', 15], cup: ['ml', 240],
  pc: ['pc', 1],
};

export function toBase(quantity: number, unit: Unit): [amount: number, baseUnit: BaseUnit] {
  const [baseUnit, factor] = TO_BASE[unit];
  return [quantity * factor, baseUnit];
}

/** Shows big amounts in kg / l, and drops pointless decimals. */
export function pretty(amount: number, baseUnit: BaseUnit): string {
  if (baseUnit !== 'pc' && amount >= 1000) {
    return `${trimDecimals(amount / 1000)} ${baseUnit === 'g' ? 'kg' : 'l'}`;
  }
  return `${trimDecimals(amount)} ${baseUnit}`;
}

function trimDecimals(value: number): string {
  return String(Number(value.toFixed(2)));
}
