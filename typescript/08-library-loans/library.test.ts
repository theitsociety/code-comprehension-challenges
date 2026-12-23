import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { lateFeeCents } from './fees.ts';
import { Library, LoanRefused, Member } from './library.ts';

describe('fees', () => {
  test('a return on time is free', () => {
    assert.equal(lateFeeCents('2026-04-15', '2026-04-15'), 0);
  });

  test('a fee per day late, with a cap', () => {
    assert.equal(lateFeeCents('2026-04-15', '2026-04-18'), 75);
    assert.equal(lateFeeCents('2026-04-15', '2026-08-01'), 1500);
  });
});

describe('library', () => {
  test('borrow and return late', () => {
    const library = new Library(['Dune']);
    const member = new Member('M-1', 'Ana');
    const loan = library.borrow(member, 'Dune', '2026-04-01');
    assert.equal(loan.due, '2026-04-15');
    assert.equal(library.giveBack(member, 'Dune', '2026-04-17'), 50);
    assert.deepEqual(member.loans, []);
    assert.ok(library.onShelf.has('Dune'));
  });

  test('a book that is not on the shelf is refused', () => {
    const library = new Library(['Dune']);
    assert.throws(() => library.borrow(new Member('M-2', 'Ben'), 'Ulysses', '2026-04-01'), LoanRefused);
  });
});
