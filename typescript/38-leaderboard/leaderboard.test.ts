import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { ranked, top } from './ranking.ts';
import { ScoreBoard } from './scores.ts';

const at = (minute: number): Date => new Date(Date.UTC(2026, 4, 15, 19, minute));

describe('leaderboard', () => {
  let board: ScoreBoard;

  beforeEach(() => {
    board = new ScoreBoard();
  });

  test('keeps only the best score', () => {
    assert.equal(board.submit('ana', 500, at(0)), true);
    assert.equal(board.submit('ana', 400, at(5)), false);
    assert.equal(board.submit('ana', 600, at(9)), true);
    assert.deepEqual(board.entries().map((e) => e.score), [600]);
  });

  test('equal scores share a rank', () => {
    board.submit('ana', 900, at(0));
    board.submit('ben', 800, at(0));
    board.submit('cem', 800, at(0));
    board.submit('dev', 700, at(0));
    assert.deepEqual(ranked(board.entries()).map((row) => row.rank), [1, 2, 2, 4]);
  });

  test('top n', () => {
    board.submit('ana', 300, at(0));
    board.submit('ben', 900, at(1));
    board.submit('cem', 600, at(2));
    board.submit('dev', 100, at(3));
    assert.deepEqual(top(board.entries(), 2).map((row) => row.entry.player), ['ben', 'cem']);
  });
});
