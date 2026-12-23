/** Thursday to Saturday at the help desk, then Monday's 10:00 escalation run. */

import { HelpDesk } from './tickets.ts';

/** A moment in June 2026. */
function june(day: number, hour: number, minute = 0): Date {
  return new Date(Date.UTC(2026, 5, day, hour, minute));
}

/** For example "Thu 16:00". */
function when(at: Date): string {
  return `${at.toUTCString().slice(0, 3)} ${at.toISOString().slice(11, 16)}`;
}

function main(): void {
  const desk = new HelpDesk();
  const login = desk.open("Can't log in after password reset", 'high', june(4, 16));
  const outage = desk.open('Dashboard down for the whole team', 'urgent', june(5, 10));
  desk.open('Invoice shows the wrong VAT number', 'normal', june(5, 15));
  desk.open('Feature idea: dark mode', 'low', june(6, 11));
  desk.open('Export to CSV times out', 'high', june(5, 16, 30));

  desk.answer(login.id, june(5, 10, 30));
  desk.answer(outage.id, june(5, 11, 15));

  console.log('Tickets:');
  for (const t of desk.tickets.values()) {
    const answered = t.answeredAt ? when(t.answeredAt) : '-';
    const times = `opened ${when(t.openedAt)}  due ${when(t.dueAt)}  answered ${answered.padEnd(9)}`;
    console.log(`  ${t.id}  ${t.priority.padEnd(7)} ${times}  ${t.subject}`);
  }

  const now = june(8, 10);
  console.log(`\nEscalation run at ${when(now)}:`);
  const escalated = desk.escalateOverdue(now);
  for (const t of escalated) {
    console.log(`  ${t.id} missed its deadline (${when(t.dueAt)}) -> now ${t.priority}, assigned to ${t.assignee}`);
  }
  if (escalated.length === 0) {
    console.log('  nothing to escalate');
  }

  console.log('\nStill waiting for an answer:');
  for (const t of desk.waiting()) {
    console.log(`  ${t.id}  due ${when(t.dueAt)}  ${t.assignee}`);
  }
}

main();
