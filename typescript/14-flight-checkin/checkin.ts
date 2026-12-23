/** The check-in desk: seats passengers and issues boarding passes. */

import { groupFor } from './boarding.ts';
import type { Cabin, Passenger } from './passengers.ts';
import type { SeatMap } from './seatmap.ts';

export interface BoardingPass {
  readonly name: string;
  readonly flight: string;
  readonly cabin: Cabin;
  readonly seat: string;
  readonly group: number;
}

export class CheckInDesk {
  readonly flight: string;
  readonly seatMap: SeatMap;
  readonly passengers = new Map<string, Passenger>();
  readonly passes = new Map<string, BoardingPass>();

  constructor(flight: string, seatMap: SeatMap) {
    this.flight = flight;
    this.seatMap = seatMap;
  }

  checkIn(passenger: Passenger): BoardingPass {
    const existing = this.passes.get(passenger.name);
    if (existing) {
      return existing;
    }
    passenger.seat = this.seatMap.assign(passenger.cabin, passenger.name);
    passenger.checkedInSeq = this.passengers.size;
    this.passengers.set(passenger.name, passenger);
    const boardingPass: BoardingPass = {
      name: passenger.name,
      flight: this.flight,
      cabin: passenger.cabin,
      seat: passenger.seat,
      group: groupFor(passenger),
    };
    this.passes.set(passenger.name, boardingPass);
    return boardingPass;
  }

  /** A new boarding pass after a seat change. */
  reissue(passenger: Passenger): BoardingPass {
    const oldPass = this.passes.get(passenger.name);
    if (!oldPass) {
      throw new Error(`${passenger.name} has not checked in`);
    }
    const boardingPass: BoardingPass = { ...oldPass, cabin: passenger.cabin, seat: passenger.seat };
    this.passes.set(passenger.name, boardingPass);
    return boardingPass;
  }
}
