/** The ticket pool: every ticket is available, held for someone who's paying, or sold. */

export class SoldOut extends Error {}

export class TicketPool {
  readonly total: number;
  held = 0;
  sold = 0;

  constructor(total: number) {
    this.total = total;
  }

  available(): number {
    return this.total - this.held - this.sold;
  }

  hold(quantity: number): void {
    if (quantity > this.available()) {
      throw new SoldOut(`only ${this.available()} tickets left`);
    }
    this.held += quantity;
  }

  release(quantity: number): void {
    this.held -= quantity;
  }

  /** Held tickets become sold. */
  sell(quantity: number): void {
    this.held -= quantity;
    this.sold += quantity;
  }
}
