/** Boarding groups and the order people are called to the gate. */

import type { BoardingPass } from './checkin.ts';
import type { Passenger } from './passengers.ts';

const WINDOW = ['A', 'F'];

/** 1 business, 2 platinum/gold, 3 silver, 4 window seats, 5 everyone else. */
export function groupFor(passenger: Passenger): number {
  if (passenger.cabin === 'business') {
    return 1;
  }
  if (passenger.status === 'platinum' || passenger.status === 'gold') {
    return 2;
  }
  if (passenger.status === 'silver') {
    return 3;
  }
  if (WINDOW.includes(passenger.seat.slice(-1))) {
    return 4;
  }
  return 5;
}

function rowOf(seat: string): number {
  return Number(seat.slice(0, -1));
}

/** By group; within a group, back rows first. */
export function boardingOrder(passes: Iterable<BoardingPass>): BoardingPass[] {
  return [...passes].sort(
    (a, b) => a.group - b.group || rowOf(b.seat) - rowOf(a.seat) || (a.seat < b.seat ? -1 : 1),
  );
}
