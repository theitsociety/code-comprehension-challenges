/** Holds: tickets set aside for a customer while they pay. A hold that isn't paid in time expires. */

import { CLOCK } from './clock.ts';

export interface Hold {
  readonly id: string;
  readonly customer: string;
  readonly quantity: number;
  readonly placedAt: number;
  readonly expiresAt: number;
  status: 'active' | 'paid' | 'expired';
}

const DEFAULT_PLACED_AT = CLOCK.now();

export class HoldBook {
  readonly holds = new Map<string, Hold>(); // key: hold id
  private readonly holdMinutes: number;

  constructor(holdMinutes: number) {
    this.holdMinutes = holdMinutes;
  }

  place(customer: string, quantity: number, placedAt = DEFAULT_PLACED_AT): Hold {
    const id = `H${this.holds.size + 1}`;
    const expiresAt = placedAt + this.holdMinutes;
    const hold: Hold = { id, customer, quantity, placedAt, expiresAt, status: 'active' };
    this.holds.set(id, hold);
    return hold;
  }

  /** Marks active holds whose time is up as expired, and returns them. */
  expireDue(now: number): Hold[] {
    const due = [...this.holds.values()].filter((hold) => hold.status === 'active' && hold.expiresAt <= now);
    for (const hold of due) {
      hold.status = 'expired';
    }
    return due;
  }

  activeQuantity(customer: string): number {
    return [...this.holds.values()]
      .filter((hold) => hold.customer === customer && hold.status === 'active')
      .reduce((sum, hold) => sum + hold.quantity, 0);
  }
}
