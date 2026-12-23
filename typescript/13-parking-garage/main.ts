/** Tuesday at the Riverside garage: $4 per started hour, $24 daily cap, 15 minutes free. */

import { Garage } from './garage.ts';
import { RateCard } from './rates.ts';
import { money, receiptLine } from './receipts.ts';

function t(day: number, time: string): Date {
  return new Date(`2026-09-${day}T${time}Z`);
}

function main(): void {
  const garage = new Garage(new RateCard(), 50);
  const visits = [
    { plate: 'KLM-204', entered: t(13, '18:00'), exited: t(15, '19:30') }, // parked since Sunday evening
    { plate: 'ABC-123', entered: t(15, '08:00'), exited: t(15, '08:10') },
    { plate: 'CDE-456', entered: t(15, '08:30'), exited: t(15, '09:20') },
    { plate: 'EFG-789', entered: t(15, '09:00'), exited: t(15, '11:40') },
    { plate: 'GHI-012', entered: t(15, '07:00'), exited: t(15, '19:30') },
  ];
  for (const { plate, entered } of visits) {
    garage.enter(plate, entered);
  }

  console.log('Exits on Tuesday:');
  for (const { plate, exited } of visits.toSorted((a, b) => a.exited.getTime() - b.exited.getTime())) {
    console.log(`  ${receiptLine(garage.exit(plate, exited))}`);
  }

  console.log(`\nTakings: ${money(garage.takingsCents())} from ${garage.closedTickets.length} cars`);
}

main();
