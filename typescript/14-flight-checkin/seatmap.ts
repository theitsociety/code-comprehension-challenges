/** The aircraft's seats per cabin, and which ones are taken. */

import type { Cabin } from './passengers.ts';

export interface CabinLayout {
  rows: number[];
  letters: string; // e.g. 'ABCDEF'
}

export class NoSeatLeft extends Error {}

function seatNames({ rows, letters }: CabinLayout): string[] {
  return rows.flatMap((row) => [...letters].map((letter) => `${row}${letter}`));
}

export class SeatMap {
  private readonly seats: Record<Cabin, string[]>;
  private readonly occupants = new Map<string, string>(); // seat -> passenger name

  constructor(layout: Record<Cabin, CabinLayout>) {
    this.seats = { business: seatNames(layout.business), economy: seatNames(layout.economy) };
  }

  freeSeats(cabin: Cabin): string[] {
    return this.seats[cabin].filter((seat) => !this.occupants.has(seat));
  }

  /** Gives the passenger the first free seat in the cabin, front to back. */
  assign(cabin: Cabin, name: string): string {
    const free = this.freeSeats(cabin);
    if (free.length === 0) {
      throw new NoSeatLeft(`no ${cabin} seat left`);
    }
    this.occupants.set(free[0], name);
    return free[0];
  }

  release(seat: string): void {
    this.occupants.delete(seat);
  }

  occupant(seat: string): string | undefined {
    return this.occupants.get(seat);
  }
}
