/** A morning shift with two doctors. */

import { EmergencyDepartment } from './department.ts';
import { formatTime, Patient } from './patients.ts';

const ARRIVALS: [id: string, name: string, level: number, clock: string][] = [
  ['P1', 'Ahmet Kaya', 2, '08:00'],
  ['P2', 'Maria Lopez', 3, '08:02'],
  ['P3', 'John Park', 4, '08:05'],
  ['P4', 'Selin Arslan', 4, '08:12'],
  ['P5', 'Omar Haddad', 2, '08:20'],
  ['P6', 'Grace Chen', 5, '08:31'],
  ['P7', 'Lukas Weber', 3, '08:58'],
  ['P8', 'Ayla Demir', 3, '09:04'],
];
const BOARD_AT = '09:15';

/** '09:05' -> 545. */
function at(clock: string): number {
  const [hours, minutes] = clock.split(':').map(Number);
  return hours * 60 + minutes;
}

function main(): void {
  const ed = new EmergencyDepartment(['Dr. Aydin', 'Dr. Novak'], at('08:00'));
  const arrivals = ARRIVALS.map(([id, name, level, clock]) => new Patient(id, name, level, at(clock)));

  let board: string[] = [];
  for (let now = at('08:00'); now <= at('11:00'); now++) {
    for (const patient of arrivals.filter((p) => p.arrived === now)) {
      ed.arrive(patient);
    }
    ed.tick(now);
    if (now === at(BOARD_AT)) {
      board = ed.queue.waiting().map((p) => `${p.name} (level ${p.level}, since ${formatTime(p.arrived)})`);
    }
  }

  console.log(ed.log.join('\n'));
  console.log(`\nwaiting-room board at ${BOARD_AT}:`);
  for (const [index, line] of board.entries()) {
    console.log(`  ${index + 1}. ${line}`);
  }
  console.log('\nwaits:');
  for (const p of ed.patients) {
    const waited = String(p.waitMinutes() ?? '-').padStart(3);
    console.log(
      `  ${p.id} ${p.name.padEnd(13)} arrived ${formatTime(p.arrived)}` +
        `  seen ${formatTime(p.seenAt)} by ${p.seenBy}  waited ${waited} min`,
    );
  }
}

main();
