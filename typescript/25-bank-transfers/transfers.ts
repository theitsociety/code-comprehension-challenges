/** Moves money between accounts, within the daily limits, and logs every attempt. */

import { type Account, AccountError } from './accounts.ts';
import { type DailyLimits, LimitExceeded } from './limits.ts';
import type { Entry, TransactionLog } from './txlog.ts';

export class TransferService {
  private readonly accounts: ReadonlyMap<string, Account>;
  private readonly limits: DailyLimits;
  private readonly log: TransactionLog;

  constructor(accounts: ReadonlyMap<string, Account>, limits: DailyLimits, log: TransactionLog) {
    this.accounts = accounts;
    this.limits = limits;
    this.log = log;
  }

  private account(id: string): Account {
    const account = this.accounts.get(id);
    if (!account) {
      throw new Error(`no account ${id}`);
    }
    return account;
  }

  /** Returns the log entry. A transfer that can't go through is logged as FAILED with the reason. */
  transfer(sourceId: string, targetId: string, cents: number, at: string): Entry {
    if (cents <= 0) {
      throw new RangeError('amount must be positive');
    }
    if (sourceId === targetId) {
      throw new Error("can't transfer to the same account");
    }
    const source = this.account(sourceId);
    const target = this.account(targetId);
    const day = at.slice(0, 10);
    try {
      this.limits.check(sourceId, cents, day);
      source.withdraw(cents);
      target.deposit(cents);
    } catch (error) {
      if (!(error instanceof LimitExceeded || error instanceof AccountError)) throw error;
      return this.log.add(at, sourceId, targetId, cents, 'FAILED', error.message);
    }
    this.limits.record(sourceId, cents, day);
    return this.log.add(at, sourceId, targetId, cents, 'DONE');
  }
}
