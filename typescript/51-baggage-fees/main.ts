/** Morning check-in for flight IT 204. */

import { Booking, type Passenger } from './booking.ts';
import { CheckInDesk } from './checkin.ts';
import { BagRejected } from './fees.ts';

function checkIn(desk: CheckInDesk, passenger: Passenger, weightKg: number): void {
  const who = `${passenger.bookingRef}  ${passenger.name.padEnd(10)}`;
  try {
    const tag = desk.checkBag(passenger, weightKg);
    const bag = `bag ${tag.bagNumber}  ${weightKg.toFixed(1).padStart(5)} kg  $${String(tag.fee).padStart(3)}`;
    console.log(`${who} ${passenger.fareClass.padEnd(9)} ${bag}  ${tag.reasons.join(', ') || 'included in fare'}`);
  } catch (error) {
    if (!(error instanceof BagRejected)) {
      throw error;
    }
    console.log(`${who} REJECTED: ${error.message}`);
  }
}

function main(): void {
  const couple = new Booking('ABC123');
  const ana = couple.add('P1', 'Ana Park', 'standard');
  const leo = couple.add('P2', 'Leo Park', 'standard');
  const sam = new Booking('XYZ789').add('P3', 'Sam Ito', 'basic');
  const priya = new Booking('KLM456').add('P4', 'Priya Rao', 'business');

  const desk = new CheckInDesk();
  const bags: [Passenger, number][] = [
    [ana, 21], [leo, 25.5], [sam, 19], [priya, 30], [priya, 28], [priya, 12], [sam, 34],
  ];
  for (const [passenger, weightKg] of bags) {
    checkIn(desk, passenger, weightKg);
  }

  console.log(`\nFees collected: $${desk.totalFees()}`);
}

main();
