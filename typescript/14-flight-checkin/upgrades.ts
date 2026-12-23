/** Upgrades at the close of check-in: free business seats go to the highest status first. */

import type { CheckInDesk } from './checkin.ts';
import type { Passenger } from './passengers.ts';

/** Economy passengers with a status, best status first, then who checked in first. */
function candidates(desk: CheckInDesk): Passenger[] {
  return [...desk.passengers.values()]
    .filter((p) => p.cabin === 'economy' && p.statusRank > 0)
    .sort((a, b) => b.statusRank - a.statusRank || a.checkedInSeq - b.checkedInSeq);
}

export function runUpgrades(desk: CheckInDesk): string[] {
  const log: string[] = [];
  const free = desk.seatMap.freeSeats('business').length;
  for (const passenger of candidates(desk).slice(0, free)) {
    const oldSeat = passenger.seat;
    passenger.seat = desk.seatMap.assign('business', passenger.name);
    passenger.cabin = 'business';
    desk.seatMap.release(oldSeat);
    desk.reissue(passenger);
    log.push(`${passenger.name} (${passenger.status}) upgraded ${oldSeat} -> ${passenger.seat}`);
  }
  return log;
}
