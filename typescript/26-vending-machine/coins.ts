/** Coins the machine accepts, and how it pays change back. All amounts are in cents. */

export const COINS: readonly number[] = [200, 100, 25, 10, 5]; // $2, $1, quarter, dime, nickel

export type CashBox = Map<number, number>; // coin -> how many

export class CannotMakeChange extends Error {}

export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** Picks coins worth `amount` from the cash box, largest coins first. Doesn't touch the box. */
export function makeChange(amount: number, cashBox: ReadonlyMap<number, number>): number[] {
  const change: number[] = [];
  const left = new Map(cashBox);
  let owed = amount;
  for (const coin of COINS) {
    let count = left.get(coin) ?? 0;
    while (owed >= coin && count > 0) {
      change.push(coin);
      count -= 1;
      owed -= coin;
    }
    left.set(coin, count);
  }
  if (owed > 0) {
    throw new CannotMakeChange(`can't give ${money(owed)} back`);
  }
  return change;
}
