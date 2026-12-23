import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { awaitingConfirmation, recipients, type Issue } from './issues.ts';
import { SubscriberList } from './subscribers.ts';

describe('subscriber list', () => {
  const issue: Issue = { number: 1, sendOn: '2026-03-09', sections: ['events'] };
  let people: SubscriberList;

  beforeEach(() => {
    people = new SubscriberList();
    people.subscribe('ana@example.com', 'Ana', ['events'], '2026-03-01');
    people.confirm('ana@example.com');
  });

  test('a confirmed subscriber gets the issue', () => {
    assert.deepEqual(recipients(issue, people).map((s) => s.email), ['ana@example.com']);
  });

  test('an unsubscribed subscriber is left out', () => {
    assert.equal(people.unsubscribe('ana@example.com'), true);
    assert.deepEqual(recipients(issue, people), []);
  });

  test('an unconfirmed sign-up waits and gets nothing', () => {
    people.subscribe('ben@example.com', 'Ben', ['events'], '2026-03-05');
    assert.equal(recipients(issue, people).length, 1);
    assert.deepEqual(awaitingConfirmation(people, '2026-03-09').map((s) => s.email), ['ben@example.com']);
  });

  test('sign-up is case-insensitive', () => {
    people.subscribe('ANA@Example.com', 'Ana', ['jobs'], '2026-03-02');
    assert.equal(people.all().length, 1);
  });
});
