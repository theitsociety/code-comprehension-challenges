/** A morning of rides. */

import { dollars } from './pricing.ts';
import { billedMinutes } from './rentals.ts';
import { Station, StationFull } from './stations.ts';
import { BikeShare } from './system.ts';

const at = (clock: string): Date => new Date(`2026-06-03T${clock}Z`);

function main(): void {
  const share = new BikeShare([
    new Station('Harbor', 4, ['B1', 'B2', 'B6']),
    new Station('Library', 2, ['B3', 'B4']),
    new Station('Park', 4, ['B5']),
  ]);

  share.rent('ana', 'Harbor', at('08:00:00'));
  share.rent('ben', 'Harbor', at('08:05:00'));
  share.rent('cem', 'Harbor', at('08:10:00'), true);
  share.rent('dia', 'Park', at('09:00:00'));

  for (const [rider, station, clock] of [
    ['ana', 'Library', '08:24:40'],
    ['ana', 'Park', '08:25:30'],
    ['ben', 'Park', '08:46:10'],
    ['cem', 'Harbor', '09:10:00'],
    ['dia', 'Harbor', '10:14:20'],
  ]) {
    try {
      share.giveBack(rider, station, at(clock));
    } catch (error) {
      if (!(error instanceof StationFull)) {
        throw error;
      }
      console.log(`${clock}  ${rider} can't return at ${station}: no free dock`);
    }
  }

  share.rent('eli', 'Library', at('09:30:00'));
  share.giveBack('eli', 'Park', at('10:01:30'));

  console.log('\nreceipts:');
  for (const ride of share.finished) {
    const kind = ride.member ? 'member' : 'casual';
    const route = `${ride.startStation.padEnd(8)} -> ${(ride.endStation ?? '').padEnd(8)}`;
    const minutes = String(billedMinutes(ride)).padStart(3);
    const fare = dollars(ride.fareCents ?? 0).padStart(6);
    console.log(`  ${ride.rider.padEnd(4)} ${kind.padEnd(7)} ${route} ${minutes} min  ${fare}`);
  }

  console.log('\nstations:');
  for (const { name, bikes, capacity } of share.stations.values()) {
    console.log(`  ${name.padEnd(8)} ${bikes.length}/${capacity}  ${bikes.join(', ')}`);
  }
}

main();
