import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { AlreadyVoted, Poll, UnknownOption } from './polls.ts';
import { tally } from './results.ts';

/** A poll as it comes back from storage, with the votes cast so far. */
function lunchPoll(ballots: Record<string, string> = {}): Poll {
  return new Poll('poll-1', 'Lunch?', ['Pizza', 'Salad'], new Map(Object.entries(ballots)));
}

describe('poll', () => {
  test('one vote per member', () => {
    const poll = lunchPoll({ ana: 'Pizza' });
    assert.throws(() => poll.vote('ana', 'Salad'), AlreadyVoted);
  });

  test('options match ignoring case', () => {
    const poll = lunchPoll();
    poll.vote('ana', ' pizza ');
    assert.deepEqual([...poll.ballots], [['ana', 'Pizza']]);
  });

  test('an unknown option is rejected', () => {
    assert.throws(() => lunchPoll().vote('ana', 'Soup'), UnknownOption);
  });

  test('percentages', () => {
    const poll = lunchPoll({ ana: 'Pizza', ben: 'Pizza', cem: 'Salad' });
    poll.vote('dia', 'Pizza');
    assert.deepEqual(tally(poll), [
      { option: 'Pizza', votes: 3, percent: 75 },
      { option: 'Salad', votes: 1, percent: 25 },
    ]);
  });
});
