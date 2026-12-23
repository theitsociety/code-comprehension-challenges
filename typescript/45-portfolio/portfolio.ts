/** The portfolio: open lots per symbol, and the sales made so far. */

import { costOf, takeFifo, type Lot } from './lots.ts';
import type { Trade } from './trades.ts';

export interface Sale {
  readonly on: string;
  readonly symbol: string;
  readonly shares: number;
  readonly proceeds: number;
  readonly cost: number;
  readonly gain: number;
}

export class Portfolio {
  readonly lots = new Map<string, Lot[]>();
  readonly sales: Sale[] = [];

  apply(trade: Trade): void {
    if (trade.side === 'BUY') {
      this.buy(trade.symbol, trade.shares, trade.price, trade.on);
    } else {
      this.sell(trade.symbol, trade.shares, trade.price, trade.on);
    }
  }

  buy(symbol: string, shares: number, price: number, on: string): void {
    const lots = this.lots.get(symbol) ?? [];
    lots.push({ symbol, boughtOn: on, shares, costPerShare: price });
    this.lots.set(symbol, lots);
  }

  sell(symbol: string, shares: number, price: number, on: string): Sale {
    const cost = costOf(takeFifo(this.lots.get(symbol) ?? [], shares));
    const proceeds = price * shares;
    const sale: Sale = { on, symbol, shares, proceeds, cost, gain: proceeds - cost };
    this.sales.push(sale);
    return sale;
  }

  /** The gain a sale would realize today, without selling (the tax estimate screen). */
  previewSale(symbol: string, shares: number, price: number): number {
    const lots = [...(this.lots.get(symbol) ?? [])];
    const taken = takeFifo(lots, shares);
    return price * shares - costOf(taken);
  }

  sharesHeld(symbol: string): number {
    return (this.lots.get(symbol) ?? []).reduce((sum, lot) => sum + lot.shares, 0);
  }
}
