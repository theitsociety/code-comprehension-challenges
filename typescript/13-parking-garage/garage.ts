/** Tickets: issued at the entry barrier, paid at the exit. */

import type { RateCard } from './rates.ts';

let nextNumber = 1001;

export class Ticket {
  readonly number: number;
  readonly plate: string;
  readonly enteredAt: Date;
  exitedAt?: Date;
  paidCents?: number;

  constructor(number: number, plate: string, enteredAt: Date) {
    this.number = number;
    this.plate = plate;
    this.enteredAt = enteredAt;
  }

  minutesParked(): number {
    if (!this.exitedAt) {
      throw new Error(`ticket ${this.number} hasn't exited yet`);
    }
    return Math.floor((this.exitedAt.getTime() - this.enteredAt.getTime()) / 60_000);
  }
}

export class Garage {
  readonly rates: RateCard;
  readonly spaces: number;
  readonly openTickets = new Map<string, Ticket>(); // key: plate
  readonly closedTickets: Ticket[] = [];

  constructor(rates: RateCard, spaces: number) {
    this.rates = rates;
    this.spaces = spaces;
  }

  enter(plate: string, at: Date): Ticket {
    if (this.openTickets.size >= this.spaces) {
      throw new Error('garage full');
    }
    const ticket = new Ticket(nextNumber++, plate, at);
    this.openTickets.set(plate, ticket);
    return ticket;
  }

  exit(plate: string, at: Date): Ticket {
    const ticket = this.openTickets.get(plate);
    if (!ticket) {
      throw new Error(`no open ticket for ${plate}`);
    }
    this.openTickets.delete(plate);
    ticket.exitedAt = at;
    ticket.paidCents = this.rates.feeCents(ticket.minutesParked());
    this.closedTickets.push(ticket);
    return ticket;
  }

  takingsCents(): number {
    return this.closedTickets.reduce((sum, t) => sum + (t.paidCents ?? 0), 0);
  }
}
