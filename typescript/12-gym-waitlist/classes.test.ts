import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { GymClass } from './classes.ts';
import { Member } from './members.ts';

describe('gym class', () => {
  let spin: GymClass;

  beforeEach(() => {
    spin = new GymClass('Spin', '2026-06-06T07:00', 2);
    spin.book(new Member('Maya'), '2026-06-05T08:00');
    spin.book(new Member('Leo'), '2026-06-05T08:01');
  });

  test('a full class waitlists new bookings', () => {
    assert.equal(spin.book(new Member('Alice'), '2026-06-05T08:02'), 'waitlisted');
    assert.deepEqual(spin.roster, ['Maya', 'Leo']);
  });

  test('a premium member is promoted first', () => {
    spin.book(new Member('Alice'), '2026-06-05T08:02');
    spin.book(new Member('Omar', 'premium'), '2026-06-05T08:03');
    spin.cancel('Maya');
    assert.deepEqual(spin.roster, ['Leo', 'Omar']);
  });

  test('first come, first served within a tier', () => {
    spin.book(new Member('Alice'), '2026-06-05T08:02');
    spin.book(new Member('Bob'), '2026-06-05T08:03');
    spin.cancel('Leo');
    assert.deepEqual(spin.roster, ['Maya', 'Alice']);
  });

  test('leaving the waitlist does not promote anyone', () => {
    spin.book(new Member('Alice'), '2026-06-05T08:02');
    spin.cancel('Alice');
    assert.equal(spin.waitlist.size, 0);
    assert.deepEqual(spin.roster, ['Maya', 'Leo']);
  });
});
