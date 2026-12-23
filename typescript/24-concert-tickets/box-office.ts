/** The box office: requests put tickets on hold, checkout turns a hold into a sale. */

import { CLOCK, formatTime } from './clock.ts';
import { type Hold, HoldBook } from './holds.ts';
import { checkAccess, type SaleConfig, SaleError } from './sale.ts';
import type { TicketPool } from './tickets.ts';

export class BoxOffice {
  readonly pool: TicketPool;
  readonly bought = new Map<string, number>(); // customer -> tickets paid for
  private readonly config: SaleConfig;
  private readonly holds: HoldBook;

  constructor(config: SaleConfig, pool: TicketPool) {
    this.config = config;
    this.pool = pool;
    this.holds = new HoldBook(config.holdMinutes);
  }

  private expireHolds(): void {
    for (const hold of this.holds.expireDue(CLOCK.now())) {
      this.pool.release(hold.quantity);
    }
  }

  request(customer: string, quantity: number, code?: string): Hold {
    this.expireHolds();
    checkAccess(this.config, CLOCK.now(), code);
    const limit = this.config.perCustomerLimit;
    const has = (this.bought.get(customer) ?? 0) + this.holds.activeQuantity(customer);
    if (has + quantity > limit) {
      throw new SaleError(`limit is ${limit} per customer, ${customer} already has ${has}`);
    }
    this.pool.hold(quantity);
    return this.holds.place(customer, quantity);
  }

  checkout(holdId: string): void {
    this.expireHolds();
    const hold = this.holds.holds.get(holdId);
    if (!hold) {
      throw new SaleError(`no hold ${holdId}`);
    }
    if (hold.status !== 'active') {
      throw new SaleError(`hold ${holdId} is ${hold.status} (held until ${formatTime(hold.expiresAt)})`);
    }
    this.pool.sell(hold.quantity);
    hold.status = 'paid';
    this.bought.set(hold.customer, (this.bought.get(hold.customer) ?? 0) + hold.quantity);
  }
}
