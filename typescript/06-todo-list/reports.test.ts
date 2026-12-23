import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { daysLate, dueSoon, isOverdue, overdue } from './reports.ts';
import { TodoList } from './tasks.ts';

const TODAY = '2026-03-02';

describe('reports', () => {
  test('a task past its due date is overdue', () => {
    const task = new TodoList().add('Renew passport', '2026-02-20');
    assert.equal(isOverdue(task, TODAY), true);
    assert.equal(daysLate(task, TODAY), 10);
  });

  test('a done task is never overdue', () => {
    const todo = new TodoList();
    const task = todo.add('Send tax documents', '2026-02-27');
    todo.complete(task.id, '2026-02-26');
    assert.deepEqual(overdue(todo, TODAY), []);
  });

  test('a task without a due date is not overdue', () => {
    const task = new TodoList().add('Water the plants');
    assert.equal(isOverdue(task, TODAY), false);
  });

  test('due soon skips tasks far ahead', () => {
    const todo = new TodoList();
    todo.add('Book dentist', '2026-03-04');
    todo.add('Return library books', '2026-03-09');
    assert.deepEqual(dueSoon(todo, TODAY).map((task) => task.title), ['Book dentist']);
  });
});
