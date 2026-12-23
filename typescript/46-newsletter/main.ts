/** One week of the community newsletter, then the send list for issue #12. */

import { awaitingConfirmation, recipients, type Issue } from './issues.ts';
import { SubscriberList } from './subscribers.ts';

function main(): void {
  const people = new SubscriberList();

  people.subscribe('ana.silva@example.com', 'Ana', ['events', 'jobs'], '2026-03-02');
  people.subscribe('Mia.Chen@Example.com', 'Mia', ['events'], '2026-03-02');
  people.subscribe('omar@example.org', 'Omar', ['jobs'], '2026-03-03');
  people.subscribe('lee.k@example.com', 'Lee', ['events'], '2026-03-04');
  people.subscribe('zoe@example.net', 'Zoe', ['mentoring'], '2026-03-05');
  people.subscribe('raj@example.com', 'Raj', ['events'], '2026-03-06');

  for (const email of [
    'ana.silva@example.com',
    'mia.chen@example.com',
    'omar@example.org',
    'lee.k@example.com',
    'zoe@example.net',
  ]) {
    people.confirm(email);
  }

  // Unsubscribe links carry the address exactly as it was typed at sign-up.
  console.log('Mia clicks unsubscribe: Mia.Chen@Example.com');
  people.unsubscribe('Mia.Chen@Example.com');
  console.log('Omar clicks unsubscribe: omar@example.org');
  people.unsubscribe('omar@example.org');

  // Omar changes his mind and signs up again the next day.
  people.subscribe('omar@example.org', 'Omar', ['jobs'], '2026-03-07');

  const issue: Issue = { number: 12, sendOn: '2026-03-09', sections: ['events', 'jobs'] };
  const sendList = recipients(issue, people);
  console.log(`\nIssue #${issue.number} (${issue.sections.join(', ')}) goes to ${sendList.length} people:`);
  for (const s of sendList) {
    console.log(`  ${s.email.padEnd(24)} ${s.name.padEnd(6)} follows ${[...s.sections].sort().join(', ')}`);
  }

  console.log('\nStill waiting to confirm:');
  for (const s of awaitingConfirmation(people, issue.sendOn)) {
    console.log(`  ${s.email.padEnd(24)} signed up ${s.signedUp}`);
  }
}

main();
