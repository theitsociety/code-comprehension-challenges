import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { BoxOffice } from './box-office.ts';
import { CLOCK, SALE_START, timeOf } from './clock.ts';
import { type SaleConfig, SaleError } from './sale.ts';
import { TicketPool } from './tickets.ts';

const CONFIG: SaleConfig = {
  presaleOpens: SALE_START,
  generalOpens: timeOf(12),
  presaleCodes: new Set(['FAN-2026']),
  perCustomerLimit: 4,
  holdMinutes: 10,
};

describe('box office', () => {
  let office: BoxOffice;

  beforeEach(() => {
    CLOCK.set(SALE_START);
    office = new BoxOffice(CONFIG, new TicketPool(10));
  });

  test('presale needs a code', () => {
    assert.throws(() => office.request('Ben', 2), SaleError);
  });

  test('the limit counts held and bought tickets', () => {
    const hold = office.request('Ana', 2, 'FAN-2026');
    office.checkout(hold.id);
    office.request('Ana', 1, 'FAN-2026');
    assert.throws(() => office.request('Ana', 2, 'FAN-2026'), SaleError);
  });

  test('paying in time sells the tickets', () => {
    const hold = office.request('Ana', 2, 'FAN-2026');
    CLOCK.advance(9);
    office.checkout(hold.id);
    assert.equal(office.pool.sold, 2);
    assert.equal(office.pool.held, 0);
  });

  test('an unpaid hold expires and goes back on sale', () => {
    const hold = office.request('Ana', 2, 'FAN-2026');
    CLOCK.advance(10);
    assert.throws(() => office.checkout(hold.id), SaleError);
    assert.equal(office.pool.available(), 10);
  });
});
