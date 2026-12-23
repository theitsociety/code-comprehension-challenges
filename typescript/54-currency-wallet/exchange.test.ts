import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { ExchangeDesk, QuoteExpired } from './exchange.ts';
import { RateBook } from './rates.ts';
import { InsufficientFunds, Wallet } from './wallet.ts';

const T0 = new Date('2026-11-03T10:00:00Z');

describe('exchange', () => {
  let desk: ExchangeDesk;
  let wallet: Wallet;

  beforeEach(() => {
    desk = new ExchangeDesk(new RateBook({ EUR: 0.92, GBP: 0.79, JPY: 151.2 }, T0));
    wallet = new Wallet('Test');
    wallet.deposit(1000_00, 'USD', T0);
  });

  test('quote and confirm', () => {
    const quote = desk.quote('USD', 'EUR', 500_00, T0);
    assert.equal(quote.fee, 2_50);
    assert.equal(desk.confirm(wallet, quote.id, T0), 457_70);
    assert.equal(wallet.balance('USD'), 500_00);
    assert.equal(wallet.balance('EUR'), 457_70);
  });

  test('minimum fee', () => {
    assert.equal(desk.quote('USD', 'JPY', 20_00, T0).fee, 1_00);
  });

  test('an expired quote is rejected', () => {
    const quote = desk.quote('USD', 'EUR', 100_00, T0);
    assert.throws(() => desk.confirm(wallet, quote.id, new Date('2026-11-03T10:01:01Z')), QuoteExpired);
    assert.equal(wallet.balance('USD'), 1000_00);
  });

  test('cannot spend more than the balance', () => {
    const quote = desk.quote('USD', 'EUR', 1500_00, T0);
    assert.throws(() => desk.confirm(wallet, quote.id, T0), InsufficientFunds);
    assert.equal(wallet.balance('EUR'), 0);
  });
});
