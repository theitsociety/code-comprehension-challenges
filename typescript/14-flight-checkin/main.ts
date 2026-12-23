/** Check-in for flight IT204: 4 business seats (row 1), 24 economy seats (rows 20-23). */

import { boardingOrder } from './boarding.ts';
import { CheckInDesk } from './checkin.ts';
import { Passenger } from './passengers.ts';
import { SeatMap } from './seatmap.ts';
import { runUpgrades } from './upgrades.ts';

function main(): void {
  const seatMap = new SeatMap({
    business: { rows: [1], letters: 'ACDF' },
    economy: { rows: [20, 21, 22, 23], letters: 'ABCDEF' },
  });
  const desk = new CheckInDesk('IT204', seatMap);

  const online = [
    new Passenger('Ross', 'business'),
    new Passenger('Ali', 'economy', 'platinum'),
    new Passenger('Jo', 'economy'),
    new Passenger('Kim', 'economy', 'gold'),
    new Passenger('Eva', 'economy'),
    new Passenger('Sam', 'economy', 'silver'),
    new Passenger('Tom', 'economy', 'silver'),
    new Passenger('Lea', 'economy'),
  ];
  for (const passenger of online) {
    desk.checkIn(passenger);
  }

  console.log('Check-in closed. Upgrades:');
  for (const line of runUpgrades(desk)) {
    console.log(`  ${line}`);
  }

  const late = desk.checkIn(new Passenger('Max', 'economy')); // at the airport desk, after the upgrades
  console.log(`  late check-in: ${late.name} gets ${late.seat}`);

  console.log('\nBoarding passes:');
  for (const bp of desk.passes.values()) {
    console.log(`  ${bp.name.padEnd(5)} ${bp.cabin.padEnd(9)} seat ${bp.seat.padEnd(4)} group ${bp.group}`);
  }

  console.log('\nBoarding order:');
  const passes = boardingOrder(desk.passes.values());
  for (const group of new Set(passes.map((bp) => bp.group))) {
    const names = passes.filter((bp) => bp.group === group).map((bp) => `${bp.name} (${bp.seat})`);
    console.log(`  Group ${group}: ${names.join(', ')}`);
  }
}

main();
