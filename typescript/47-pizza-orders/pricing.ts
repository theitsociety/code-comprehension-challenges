/** Deals, receipt lines and the total (all in cents). */

import { DRINK_PRICE, FAMILY_DISCOUNT, FAMILY_MIN_LARGE, PARTY_DISCOUNT, PARTY_MIN_PIZZAS } from './menu.ts';
import type { Order, Pizza } from './order.ts';

export interface Saving {
  name: string;
  cents: number;
}

export interface Receipt {
  lines: { text: string; cents: number }[];
  total: number;
}

function priceOf(pizzas: Pizza[]): number {
  return pizzas.reduce((sum, pizza) => sum + pizza.price(), 0);
}

function familyDeal(order: Order): number {
  const large = order.pizzas.filter((p) => p.size === 'large');
  return large.length < FAMILY_MIN_LARGE ? 0 : Math.round(priceOf(large) * FAMILY_DISCOUNT);
}

function partyDeal(order: Order): number {
  return order.pizzas.length < PARTY_MIN_PIZZAS ? 0 : Math.round(priceOf(order.pizzas) * PARTY_DISCOUNT);
}

const DEALS: [name: string, deal: (order: Order) => number][] = [
  ['family deal: 2+ large pizzas', familyDeal],
  ['party deal: 4+ pizzas', partyDeal],
];

/** Deals don't stack: the order gets the single deal that saves the most. */
export function bestDeal(order: Order): Saving | undefined {
  const savings: Saving[] = [];
  for (const [name, deal] of DEALS) {
    const cents = deal(order);
    if (cents > 0) {
      savings.push({ name, cents });
    }
    return savings.sort((a, b) => b.cents - a.cents)[0];
  }
}

export function receipt(order: Order): Receipt {
  const lines = order.pizzas.map((p) => ({ text: p.describe(), cents: p.price() }));
  if (order.drinks > 0) {
    lines.push({ text: `${order.drinks} x drink`, cents: order.drinks * DRINK_PRICE });
  }
  const saving = bestDeal(order);
  if (saving) {
    lines.push({ text: saving.name, cents: -saving.cents });
  }
  return { lines, total: lines.reduce((sum, line) => sum + line.cents, 0) };
}

export function dollars(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const amount = (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
  return `${sign}$${amount}`;
}
