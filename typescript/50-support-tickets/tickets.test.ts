import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { addBusinessHours, nextOpen } from './business-hours.ts';
import { HelpDesk } from './tickets.ts';

function june(day: number, hour: number, minute = 0): Date {
  return new Date(Date.UTC(2026, 5, day, hour, minute));
}

describe('business hours', () => {
  test('a deadline on the same day', () => {
    assert.deepEqual(addBusinessHours(june(1, 10), 4), june(1, 14));
  });

  test('a deadline rolls into the next morning', () => {
    // Monday 15:00 + 4 business hours: 2 on Monday, 2 on Tuesday.
    assert.deepEqual(addBusinessHours(june(1, 15), 4), june(2, 11));
  });

  test('a weekend ticket starts on Monday', () => {
    assert.deepEqual(nextOpen(june(6, 11)), june(8, 9));
    assert.deepEqual(addBusinessHours(june(7, 20), 2), june(8, 11));
  });
});

describe('help desk', () => {
  test('an unanswered ticket is escalated once', () => {
    const desk = new HelpDesk();
    const ticket = desk.open('Printer on fire', 'normal', june(1, 9));
    assert.deepEqual(desk.escalateOverdue(june(1, 16)), []);
    assert.deepEqual(desk.escalateOverdue(june(1, 17, 30)), [ticket]);
    assert.equal(ticket.priority, 'high');
    assert.equal(ticket.assignee, 'team lead');
    assert.deepEqual(desk.escalateOverdue(june(2, 9)), []);
  });
});
