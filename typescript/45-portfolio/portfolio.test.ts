import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Portfolio } from './portfolio.ts';
import { parseTrade } from './trades.ts';

describe('portfolio', () => {
  let portfolio: Portfolio;

  beforeEach(() => {
    portfolio = new Portfolio();
    portfolio.buy('AAPL', 10, 100_00, '2025-01-01');
    portfolio.buy('AAPL', 10, 120_00, '2025-02-01');
  });

  test('a sale uses the oldest lots first', () => {
    const sale = portfolio.sell('AAPL', 15, 130_00, '2025-03-01');
    assert.equal(sale.cost, 1600_00); // 10 x 100 + 5 x 120
    assert.equal(sale.gain, 350_00);
    assert.equal(portfolio.sharesHeld('AAPL'), 5);
  });

  test('cannot sell more than held', () => {
    assert.throws(() => portfolio.sell('AAPL', 21, 130_00, '2025-03-01'), /only 20 held/);
  });

  test('a preview matches a real sale', () => {
    assert.equal(portfolio.previewSale('AAPL', 15, 130_00), 350_00);
  });

  test('parse a trade', () => {
    assert.deepEqual(parseTrade('2025-01-10, BUY, aapl, 40, 150.00'), {
      on: '2025-01-10',
      side: 'BUY',
      symbol: 'AAPL',
      shares: 40,
      price: 150_00,
    });
  });
});
