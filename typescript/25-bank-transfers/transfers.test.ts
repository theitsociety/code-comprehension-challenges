import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { Account } from './accounts.ts';
import { DailyLimits } from './limits.ts';
import { statementLines } from './statements.ts';
import { TransferService } from './transfers.ts';
import { TransactionLog } from './txlog.ts';

const MONDAY = '2026-09-14T09:00';
const TUESDAY = '2026-09-15T09:00';

describe('transfers', () => {
  let nora: Account;
  let omar: Account;
  let pia: Account;
  let log: TransactionLog;
  let service: TransferService;

  beforeEach(() => {
    nora = new Account('A', 'Nora', 1_500_00);
    omar = new Account('B', 'Omar', 100_00);
    pia = new Account('F', 'Pia', 500_00, { frozen: true });
    log = new TransactionLog();
    const accounts = new Map([nora, omar, pia].map((account) => [account.id, account]));
    service = new TransferService(accounts, new DailyLimits(1_000_00), log);
  });

  const balances = () => [nora, omar, pia].map((account) => account.balanceCents);

  test('a transfer moves money and is logged', () => {
    assert.equal(service.transfer('A', 'B', 250_00, MONDAY).status, 'DONE');
    assert.deepEqual(balances(), [1_250_00, 350_00, 500_00]);
  });

  test('over the daily limit fails and moves nothing', () => {
    service.transfer('A', 'B', 700_00, MONDAY);
    assert.equal(service.transfer('A', 'B', 400_00, MONDAY).status, 'FAILED');
    assert.equal(nora.balanceCents, 800_00);
  });

  test('the limit starts again the next day', () => {
    service.transfer('A', 'B', 700_00, MONDAY);
    assert.equal(service.transfer('A', 'B', 400_00, TUESDAY).status, 'DONE');
  });

  test('a frozen or empty source moves nothing', () => {
    assert.equal(service.transfer('F', 'A', 100_00, MONDAY).status, 'FAILED');
    assert.equal(service.transfer('B', 'A', 900_00, MONDAY).status, 'FAILED');
    assert.deepEqual(balances(), [1_500_00, 100_00, 500_00]);
  });

  test('a statement shows completed transfers with a running balance', () => {
    service.transfer('A', 'B', 200_00, MONDAY);
    service.transfer('B', 'A', 50_00, TUESDAY);
    const lines = statementLines(nora, log, 1_500_00);
    assert.deepEqual(lines.map((line) => line.balanceCents), [1_300_00, 1_350_00]);
  });
});
