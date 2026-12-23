/** Works out each person's share of a bill. */

import { roundToCents, type Bill } from './bill.ts';

/** What each person ate, before tax and tip. A shared dish is split evenly. */
export function foodShares(bill: Bill): Map<string, number> {
  const shares = new Map(bill.people().map((person) => [person, 0]));
  for (const dish of bill.dishes) {
    const each = dish.price / dish.sharedBy.length;
    for (const person of dish.sharedBy) {
      shares.set(person, (shares.get(person) ?? 0) + each);
    }
  }
  return shares;
}

/**
 * Each person's share of the whole bill, in dollars and cents.
 *
 * Tax and tip are added in proportion to what each person ate.
 */
export function personTotals(bill: Bill): Map<string, number> {
  const extras = (bill.tax() + bill.tip()) / bill.subtotal();
  const totals = new Map<string, number>();
  for (const [person, food] of foodShares(bill)) {
    totals.set(person, roundToCents(food * (1 + extras)));
  }
  return totals;
}
