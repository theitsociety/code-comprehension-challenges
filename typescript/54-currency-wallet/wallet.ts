/** Balances in several currencies. Every change is written to the statement. */

import { type Currency, fmt } from './money.ts';
import { Statement } from './statement.ts';

export class InsufficientFunds extends Error {}

export class Wallet {
  readonly owner: string;
  readonly statement = new Statement();
  private balances = new Map<Currency, number>();

  constructor(owner: string) {
    this.owner = owner;
  }

  balance(currency: Currency): number {
    return this.balances.get(currency) ?? 0;
  }

  deposit(amount: number, currency: Currency, at: Date): void {
    this.post(currency, amount, 'deposit', at);
  }

  withdraw(amount: number, currency: Currency, description: string, at: Date): void {
    if (amount > this.balance(currency)) {
      throw new InsufficientFunds(`need ${fmt(amount, currency)}, have ${fmt(this.balance(currency), currency)}`);
    }
    this.post(currency, -amount, description, at);
  }

  receive(amount: number, currency: Currency, description: string, at: Date): void {
    this.post(currency, amount, description, at);
  }

  private post(currency: Currency, amount: number, description: string, at: Date): void {
    const balance = this.balance(currency) + amount;
    this.balances.set(currency, balance);
    this.statement.add({ at, currency, description, amount, balance });
  }
}
