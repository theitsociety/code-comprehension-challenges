/** Replies come in for Mia's birthday dinner (10 seats); one guest changes their reply. */

import { Event, EventFull } from './event.ts';
import { partySize } from './guests.ts';

const INVITED: [name: string, plusOnesAllowed: number][] = [
  ['Alice', 1],
  ['Bob', 2],
  ['Carla', 0],
  ['Dan', 2],
  ['Erin', 1],
  ['Femi', 0],
];

const REPLIES: [name: string, attending: boolean, plusOnes: number][] = [
  ['Alice', true, 1],
  ['Bob', true, 2],
  ['Carla', true, 0],
  ['Bob', true, 0], // Bob's partner and kid can't make it after all
  ['Femi', false, 0],
  ['Dan', true, 2],
  ['Erin', true, 1],
];

function main(): void {
  const dinner = new Event("Mia's 30th birthday dinner", 10);
  for (const [name, plusOnesAllowed] of INVITED) {
    dinner.invite(name, plusOnesAllowed);
  }

  console.log(`${dinner.title}: ${dinner.capacity} seats\n`);
  for (const [name, attending, plusOnes] of REPLIES) {
    const reply = attending ? `yes +${plusOnes}` : 'no';
    const label = `  ${name.padEnd(6)} ${reply.padEnd(7)}`;
    try {
      dinner.rsvp(name, attending, plusOnes);
      console.log(`${label} ok       seats left: ${dinner.seatsLeft()}`);
    } catch (error) {
      if (!(error instanceof EventFull)) throw error;
      console.log(`${label} refused  (${error.message})`);
    }
  }

  console.log('\nguest list:');
  for (const invitation of dinner.guestList()) {
    console.log(`  ${invitation.name.padEnd(6)} party of ${partySize(invitation)}`);
  }
  console.log(`headcount: ${dinner.headcount()} / ${dinner.capacity}, seats left: ${dinner.seatsLeft()}`);
}

main();
