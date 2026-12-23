/** Three rentals picked up on Monday 4 May 2026, returned on different days. */

import { type Car, CLASSES, dollars } from './fleet.ts';
import { type Invoice, RentalDesk, totalCents } from './rentals.ts';

const CARS: Car[] = [
  { plate: '7KJD201', carClass: CLASSES.compact, available: true },
  { plate: '8MXL554', carClass: CLASSES.midsize, available: true },
  { plate: '6TRS918', carClass: CLASSES.suv, available: true },
];

/** 'Thu 07 May 10:00' */
function formatDate(date: Date): string {
  const [weekday, day, month, , time] = date.toUTCString().split(/,? /);
  return `${weekday} ${day} ${month} ${time.slice(0, 5)}`;
}

/** '1 day, 4:00:00' */
function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / (24 * 60));
  const clock = `${Math.floor(minutes / 60) % 24}:${String(minutes % 60).padStart(2, '0')}:00`;
  return days > 0 ? `${days} day${days === 1 ? '' : 's'}, ${clock}` : clock;
}

function printInvoice(invoice: Invoice): void {
  const { id, customer, car, days, extras, dueAt } = invoice.rental;
  const lateBy = Math.max(invoice.returnedAt.getTime() - dueAt.getTime(), 0);
  const price = (cents: number) => dollars(cents).padStart(9);
  const extrasList = extras.join(', ') || 'none';
  console.log(`\n${id} ${customer}: ${car.carClass.name} ${car.plate}, ${days} days, extras: ${extrasList}`);
  console.log(`  due      ${formatDate(dueAt)}`);
  console.log(`  returned ${formatDate(invoice.returnedAt)}  (late by ${formatDuration(lateBy)})`);
  console.log(`  rental   ${price(invoice.baseCents)}`);
  console.log(`  extras   ${price(invoice.extrasCents)}`);
  console.log(`  late     ${price(invoice.lateCents)}  (${invoice.lateDays} extra day(s))`);
  console.log(`  total    ${price(totalCents(invoice))}`);
}

function main(): void {
  const desk = new RentalDesk(CARS);
  const monday = new Date('2026-05-04T10:00Z');
  const sam = desk.pickUp('Sam', 'compact', monday, 3);
  const jo = desk.pickUp('Jo', 'suv', monday, 9, ['gps']);
  const ines = desk.pickUp('Ines', 'midsize', monday, 5, ['child_seat']);

  printInvoice(desk.returnCar(sam.id, new Date('2026-05-07T09:40Z')));
  printInvoice(desk.returnCar(ines.id, new Date('2026-05-10T14:00Z')));
  printInvoice(desk.returnCar(jo.id, new Date('2026-05-13T10:30Z')));
}

main();
