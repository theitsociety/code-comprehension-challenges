/** Tax lots: each buy is a lot with its own cost. Sales use the oldest lots first (FIFO). */

export interface Lot {
  symbol: string;
  boughtOn: string;
  shares: number;
  costPerShare: number;
}

export interface Taken {
  readonly lot: Lot;
  readonly shares: number; // how many of the sold shares came from this lot
}

/**
 * Takes shares from the oldest lots first.
 *
 * Returns how many shares were taken from which lot. Lots that are used up are removed from the array.
 */
export function takeFifo(lots: Lot[], shares: number): Taken[] {
  const available = lots.reduce((sum, lot) => sum + lot.shares, 0);
  if (shares > available) {
    throw new Error(`can't sell ${shares} shares, only ${available} held`);
  }
  const taken: Taken[] = [];
  let left = shares;
  while (left > 0) {
    const lot = lots[0];
    const n = Math.min(lot.shares, left);
    lot.shares -= n;
    left -= n;
    taken.push({ lot, shares: n });
    if (lot.shares === 0) {
      lots.shift();
    }
  }
  return taken;
}

export function costOf(taken: Taken[]): number {
  return taken.reduce((sum, { lot, shares }) => sum + lot.costPerShare * shares, 0);
}
