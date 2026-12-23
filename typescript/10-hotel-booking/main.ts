/** A week of bookings at the front desk. */

import { Hotel, NoRoomAvailable } from './hotel.ts';
import { ROOMS, type RoomKind } from './rooms.ts';
import { available } from './search.ts';

function may(day: number): string {
  return `2026-05-${String(day).padStart(2, '0')}`;
}

function main(): void {
  const hotel = new Hotel(ROOMS);
  const requests: [guest: string, kind: RoomKind, checkIn: string, checkOut: string][] = [
    ['Ana', 'double', may(1), may(4)],
    ['Ben', 'double', may(3), may(6)],
    ['Cara', 'double', may(8), may(10)],
    ['Dev', 'suite', may(2), may(5)],
  ];
  for (const [guest, kind, checkIn, checkOut] of requests) {
    const b = hotel.book(guest, kind, checkIn, checkOut);
    console.log(`#${b.id} ${guest.padEnd(5)} ${kind.padEnd(6)} room ${b.roomNumber}  ${checkIn} -> ${checkOut}`);
  }

  hotel.cancel(2);
  console.log('#2 Ben cancels');

  console.log('\nDoubles free May 9-11:');
  for (const offer of available(hotel.rooms, hotel.ledger, 'double', may(9), may(11))) {
    console.log(`  room ${offer.room.number}: ${offer.nights} nights, $${(offer.priceCents / 100).toFixed(2)}`);
  }

  for (const [guest, checkIn, checkOut] of [['Eli', may(9), may(11)], ['Fay', may(4), may(8)]]) {
    try {
      const b = hotel.book(guest, 'double', checkIn, checkOut);
      console.log(`#${b.id} ${guest.padEnd(5)} double room ${b.roomNumber}  ${checkIn} -> ${checkOut}`);
    } catch (e) {
      if (!(e instanceof NoRoomAvailable)) {
        throw e;
      }
      console.log(`${guest}: ${e.message}`);
    }
  }

  console.log('\nRoom calendar:');
  for (const room of hotel.rooms) {
    const stays = hotel.ledger
      .forRoom(room.number)
      .sort((a, b) => Date.parse(a.checkIn) - Date.parse(b.checkIn))
      .map((b) => `${b.guest} ${b.checkIn.slice(8)}-${b.checkOut.slice(8)}`);
    console.log(`  ${room.number} (${room.kind}): ${stays.join(', ') || '-'}`);
  }
}

main();
