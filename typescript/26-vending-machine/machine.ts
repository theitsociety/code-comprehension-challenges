/** The vending machine: slots of products, a cash box, and the buy flow. */

import { type CashBox, COINS, makeChange, money } from './coins.ts';

export class SoldOut extends Error {}

export class NotEnoughMoney extends Error {}

export interface Slot {
  readonly product: string;
  readonly price: number; // cents
  count: number;
}

export class VendingMachine {
  readonly slots: ReadonlyMap<string, Slot>; // key: slot code
  takings = 0;
  private readonly cashBox: CashBox;

  constructor(slots: ReadonlyMap<string, Slot>, cashBox: CashBox) {
    this.slots = slots;
    this.cashBox = new Map(COINS.map((coin) => [coin, cashBox.get(coin) ?? 0]));
  }

  /** Sells one item from slot `code`. Returns the change; throws (coins go back) if it can't sell. */
  buy(code: string, inserted: readonly number[]): number[] {
    const unknown = inserted.find((coin) => !COINS.includes(coin));
    if (unknown !== undefined) {
      throw new RangeError(`unknown coin: ${unknown}`);
    }
    const slot = this.slots.get(code);
    if (!slot) {
      throw new RangeError(`unknown slot: ${code}`);
    }
    if (slot.count === 0) {
      throw new SoldOut(`${slot.product} is sold out`);
    }
    const paid = inserted.reduce((sum, coin) => sum + coin, 0);
    if (paid <= slot.price) {
      throw new NotEnoughMoney(`${slot.product} costs ${money(slot.price)}, inserted ${money(paid)}`);
    }

    this.addCoins(inserted);
    let change: number[];
    try {
      change = makeChange(paid - slot.price, this.cashBox);
    } catch (error) {
      this.removeCoins(inserted);
      throw error;
    }
    this.removeCoins(change);
    slot.count -= 1;
    this.takings += slot.price;
    return change;
  }

  cashTotal(): number {
    return [...this.cashBox].reduce((sum, [coin, count]) => sum + coin * count, 0);
  }

  private addCoins(coins: readonly number[]): void {
    for (const coin of coins) {
      this.cashBox.set(coin, (this.cashBox.get(coin) ?? 0) + 1);
    }
  }

  private removeCoins(coins: readonly number[]): void {
    for (const coin of coins) {
      this.cashBox.set(coin, (this.cashBox.get(coin) ?? 0) - 1);
    }
  }
}
