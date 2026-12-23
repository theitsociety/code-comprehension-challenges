import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Event, EventFull } from './event.ts';

describe('event', () => {
  let event: Event;

  beforeEach(() => {
    event = new Event('Dinner', 4);
    event.invite('Alice', 2);
    event.invite('Bob', 1);
  });

  test('a yes with plus-ones takes seats', () => {
    event.rsvp('Alice', true, 2);
    assert.equal(event.seatsLeft(), 1);
    assert.equal(event.headcount(), 3);
  });

  test('a party that does not fit is refused', () => {
    event.rsvp('Alice', true, 2);
    assert.throws(() => event.rsvp('Bob', true, 1), EventFull);
    assert.equal(event.invitations.get('Bob')?.response, 'pending');
  });

  test('too many plus-ones is an error', () => {
    assert.throws(() => event.rsvp('Bob', true, 2), RangeError);
  });

  test('declining takes no seats', () => {
    event.rsvp('Bob', false);
    assert.equal(event.seatsLeft(), 4);
  });
});
