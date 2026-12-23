import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Board, WipLimitReached } from './board.ts';
import { Card } from './cards.ts';
import { cycleTime } from './metrics.ts';

function at(hour: number): Date {
  return new Date(Date.UTC(2026, 8, 7, hour));
}

describe('board', () => {
  let board: Board;

  beforeEach(() => {
    board = new Board({ 'In progress': 1 });
  });

  test('high priority is pulled first', () => {
    board.add(new Card('A', 'Older, medium', 'medium', at(8)));
    board.add(new Card('B', 'Newer, high', 'high', at(9)));
    assert.equal(board.pull(at(10))?.id, 'B');
  });

  test('oldest first within a priority', () => {
    board.add(new Card('A', 'Newer', 'low', at(9)));
    board.add(new Card('B', 'Older', 'low', at(8)));
    assert.equal(board.nextUp()?.id, 'B');
  });

  test('WIP limit', () => {
    board.add(new Card('A', 'One', 'high', at(8)));
    board.add(new Card('B', 'Two', 'high', at(8)));
    board.pull(at(9));
    assert.throws(() => board.pull(at(10)), WipLimitReached);
  });

  test('cycle time starts in In progress', () => {
    const card = new Card('A', 'One', 'high', at(8));
    board.add(card);
    board.pull(at(9));
    board.move('A', 'Done', at(15));
    assert.equal(cycleTime(card), 6 * 60 * 60 * 1000);
  });
});
