/** Monday morning at the clinic's front desk. */

import { BookingService, SlotUnavailable } from './booking.ts';
import { at, CLINIC, formatTime } from './doctors.ts';

const MONDAY = '2026-04-13';

function showDay(desk: BookingService, doctorId: string): void {
  console.log(`\n${desk.doctor(doctorId).name}, Mon 13 Apr:`);
  for (const a of desk.schedule(doctorId, MONDAY)) {
    console.log(`  ${formatTime(a.start)}-${formatTime(a.end)}  ${a.patient} (${a.id})`);
  }
  const morning = desk.free(doctorId, MONDAY).filter((start) => start < at(12));
  console.log(`  free this morning: ${morning.map(formatTime).join(', ')}`);
}

function main(): void {
  const desk = new BookingService(CLINIC);
  const bookings: [patient: string, start: number][] = [
    ['Priya', at(9)],
    ['Tom', at(9, 30)],
    ['Lena', at(10)],
  ];
  for (const [patient, start] of bookings) {
    const { id } = desk.book('D1', patient, MONDAY, start);
    console.log(`booked ${id}: ${patient} with Dr. Okafor at ${formatTime(start)}`);
  }
  const { id } = desk.book('D2', 'Yusuf', MONDAY, at(10, 20));
  console.log(`booked ${id}: Yusuf with Dr. Silva at 10:20`);

  try {
    desk.book('D1', 'Grace', MONDAY, at(10));
  } catch (error) {
    if (!(error instanceof SlotUnavailable)) throw error;
    console.log(`Grace can't have 10:00: ${error.message}`);
  }

  desk.cancel('AP2');
  console.log('Tom called to cancel AP2');
  showDay(desk, 'D1');

  const walkIn = desk.firstFree('D1', MONDAY);
  if (walkIn !== undefined) {
    const a = desk.book('D1', 'Marco', MONDAY, walkIn);
    console.log(`\nwalk-in Marco gets the earliest free slot: ${formatTime(a.start)} (${a.id})`);
  }
  showDay(desk, 'D1');
  showDay(desk, 'D2');
}

main();
