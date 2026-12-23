/** Monday morning: catch up on the to-do list and print the daily report. */

import { daysLate, dueSoon, overdue, statusLine } from './reports.ts';
import { TodoList } from './tasks.ts';

function main(): void {
  const today = '2026-03-02';
  const todo = new TodoList();
  todo.add('Renew passport', '2026-02-20');
  todo.add('Pay rent', '2026-03-02');
  todo.add('Book dentist appointment', '2026-03-04');
  todo.add('Water the plants');
  todo.add('Send tax documents', '2026-02-27');
  todo.add('Return library books', '2026-03-09');
  todo.complete(5, '2026-02-26');

  console.log(`To-do list for ${today}`);
  for (const task of todo.all()) {
    console.log(`  #${task.id} ${task.title.padEnd(26)} ${statusLine(task, today)}`);
  }

  console.log('\nDue in the next 3 days:');
  for (const task of dueSoon(todo, today)) {
    console.log(`  #${task.id} ${task.title} (${task.due})`);
  }

  console.log('\nOverdue:');
  for (const task of overdue(todo, today)) {
    console.log(`  #${task.id} ${task.title}: due ${task.due}, ${daysLate(task, today)} day(s) late`);
  }
}

main();
