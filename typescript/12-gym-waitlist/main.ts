/** Bookings for Saturday's 07:00 spin class (6 bikes), made on Friday. */

import { clock, GymClass } from './classes.ts';
import { Member } from './members.ts';
import * as notify from './notify.ts';

function friday(time: string): string {
  return `2026-06-05T${time}`;
}

function show(spin: GymClass): void {
  console.log(`  roster:   ${spin.roster.join(', ')}`);
  const queue = spin.waitlist
    .inOrder()
    .map((e) => `${e.name} (${e.priority === 0 ? 'premium' : 'standard'}, joined ${clock(e.joinedAt)})`);
  console.log(`  waitlist: ${queue.join(', ') || '-'}`);
}

function main(): void {
  const spin = new GymClass('Spin', '2026-06-06T07:00', 6);
  const bookings: [time: string, member: Member][] = [
    ['08:00', new Member('Maya')],
    ['08:02', new Member('Leo', 'premium')],
    ['08:05', new Member('Ines')],
    ['08:11', new Member('Kofi')],
    ['08:15', new Member('Hugo', 'premium')],
    ['08:19', new Member('Sara')],
    ['09:20', new Member('Zoe')],
    ['09:31', new Member('Omar', 'premium')],
    ['10:45', new Member('Ben')],
    ['11:02', new Member('Ada')],
  ];
  for (const [time, member] of bookings) {
    console.log(`${time} ${member.name.padEnd(5)} ${spin.book(member, friday(time))}`);
  }
  console.log('\nAfter bookings:');
  show(spin);

  for (const name of ['Maya', 'Ines', 'Kofi']) {
    spin.cancel(name);
    console.log(`\n${name} cancels`);
    show(spin);
  }

  console.log('\nNotifications:');
  for (const line of notify.SENT) {
    console.log(`  ${line}`);
  }
}

main();
