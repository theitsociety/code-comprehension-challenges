/** Booking requests for Thursday, March 11, 2027, from three offices. */

import { inOffice, localParts, ROOMS, type OfficeCode, type RoomName } from './offices.ts';
import { Schedule } from './schedule.ts';
import { BookingRefused, BookingService } from './service.ts';

// room, organizer, their office, title, start in THEIR local time, minutes, attendees
type Request = [RoomName, string, OfficeCode, string, string, number, number];

function main(): void {
  const schedule = new Schedule();
  const desk = new BookingService(schedule);
  const requests: Request[] = [
    ['Bosphorus', 'Deniz', 'IST', 'Sprint review', '2027-03-11 09:30', 60, 6],
    ['Bosphorus', 'Maya', 'SF', 'Roadmap call', '2027-03-10 22:00', 60, 5],
    ['Bosphorus', 'Tom', 'LON', 'Hiring sync', '2027-03-11 07:00', 30, 3],
    ['Kew', 'Tom', 'LON', 'Design crit', '2027-03-11 14:00', 60, 6],
    ['Kew', 'Tom', 'LON', 'Design crit', '2027-03-11 14:00', 60, 4],
    ['Galata', 'Maya', 'SF', '1:1 with Deniz', '2027-03-10 19:30', 30, 2],
    ['Presidio', 'Deniz', 'IST', 'All hands', '2027-03-11 19:00', 60, 9],
  ];
  for (const [room, organizer, office, title, localStart, minutes, attendees] of requests) {
    const request = `${organizer.padEnd(6)} ${room.padEnd(10)} ${localStart} ${office} time`;
    try {
      desk.book(room, organizer, office, title, localStart, minutes, attendees);
      console.log(`OK      ${request}: ${title}`);
    } catch (e) {
      if (!(e instanceof BookingRefused)) {
        throw e;
      }
      console.log(`REFUSED ${request}: ${e.message}`);
    }
  }

  for (const { name, office } of Object.values(ROOMS)) {
    console.log(`\n${name} (${office.city}), Thu Mar 11, local time`);
    for (const b of schedule.agenda(name, '2027-03-11')) {
      const start = localParts(inOffice(b.start, office)).clock;
      const end = localParts(inOffice(b.end, office)).clock;
      console.log(`  ${start}-${end}  ${b.title.padEnd(16)} ${b.organizer.padEnd(6)} ${b.attendees} people`);
    }
  }
}

main();
