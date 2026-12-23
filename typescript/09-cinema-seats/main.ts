/** Bookings come in for the 19:30 showing. */

import { SeatMap, SeatTaken } from './seating.ts';
import { Showing } from './showings.ts';

function main(): void {
  const showing = new Showing('The Long Voyage', '19:30', new SeatMap('ABCD', 6));
  const requests: [customer: string, seats: string[]][] = [
    ['Lina', ['A1', 'A2']],
    ['Omar', ['B3', 'B4']],
    ['Jae', ['C5', 'C6']],
    ['Rosa', ['D1']],
    ['Femi', ['D3', 'D4']],
  ];
  for (const [customer, seats] of requests) {
    try {
      showing.book(customer, seats);
      console.log(`${customer.padEnd(5)} booked ${seats.join(', ')}`);
    } catch (error) {
      if (!(error instanceof SeatTaken)) {
        throw error;
      }
      console.log(`${customer.padEnd(5)} could not book ${seats.join(', ')}: ${error.message}`);
    }
  }

  console.log(`\n${showing.film} at ${showing.startsAt}`);
  console.log(showing.seatMap.render());
  console.log(`\nSeats sold: ${showing.seatsSold()}, seats free: ${showing.seatMap.freeCount()}`);
  console.log(showing.soldOut ? 'SOLD OUT' : 'Tickets available');
}

main();
