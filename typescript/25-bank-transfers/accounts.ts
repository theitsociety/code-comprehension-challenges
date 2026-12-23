/** Customer accounts. All money is in cents. */

export class AccountError extends Error {}

export class InsufficientFunds extends AccountError {}

export class AccountFrozen extends AccountError {}

export class Account {
  readonly id: string;
  readonly owner: string;
  readonly frozen: boolean;
  private balance: number;

  constructor(id: string, owner: string, openingCents: number, { frozen = false } = {}) {
    this.id = id;
    this.owner = owner;
    this.balance = openingCents;
    this.frozen = frozen;
  }

  get balanceCents(): number {
    return this.balance;
  }

  withdraw(cents: number): void {
    if (this.frozen) {
      throw new AccountFrozen(`${this.id} is frozen`);
    }
    if (cents > this.balance) {
      throw new InsufficientFunds(`${this.id} has ${money(this.balance)}, needs ${money(cents)}`);
    }
    this.balance -= cents;
  }

  deposit(cents: number): void {
    if (this.frozen) {
      throw new AccountFrozen(`${this.id} is frozen`);
    }
    this.balance += cents;
  }
}

export function money(cents: number): string {
  return (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
