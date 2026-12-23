import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { BillingService } from './billing.ts';
import { invoiceTotal } from './invoices.ts';
import { BillingPeriod } from './periods.ts';

describe('billing period', () => {
  test('monthOf', () => {
    const period = BillingPeriod.monthOf('2027-02-14');
    assert.equal(period.start, '2027-02-01');
    assert.equal(period.end, '2027-02-28');
    assert.equal(period.days, 28);
  });

  test('a day outside the period is rejected', () => {
    assert.throws(() => BillingPeriod.monthOf('2027-02-01').daysLeft('2027-03-01'), RangeError);
  });
});

describe('billing', () => {
  test('a full month in advance', () => {
    const billing = new BillingService();
    billing.subscribe('acme', 'pro');
    const [invoice] = billing.runBilling('2027-03-01');
    assert.equal(invoiceTotal(invoice), 3_000);
  });

  test('an upgrade adds a credit and a charge to the next invoice', () => {
    const billing = new BillingService();
    billing.subscribe('acme', 'basic');
    billing.runBilling('2027-03-01');
    billing.changePlan('acme', 'pro', '2027-03-10');
    const [invoice] = billing.runBilling('2027-04-01');
    const [credit, charge, april] = invoice.lines.map((line) => line.amount);
    assert.ok(credit < 0);
    assert.ok(charge > -credit);
    assert.equal(april, 3_000);
  });

  test('the same plan changes nothing', () => {
    const billing = new BillingService();
    billing.subscribe('acme', 'pro');
    billing.changePlan('acme', 'pro', '2027-03-10');
    assert.deepEqual(billing.subscriptions.get('acme')?.pending, []);
  });
});
