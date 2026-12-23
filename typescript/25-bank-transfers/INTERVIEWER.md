# 25 · Bank transfers — TypeScript · Hard

**Pitch:** A bank's transfer service with daily sending limits, a log of every attempt, and statements built from that log.

## Question plan

1. **Entry point and flow.** "Walk me through `service.transfer(...)`: what is checked, what changes, and in what order?"
2. **Data model.** "Where does money live, and what is the transaction log for? How is Nora's statement built?"
3. **Trace.** "T004: Nora tries to send $600 at 13:40 and it fails with '$550.00 more'. Walk me through where that number comes from."
4. **Bug.** "Look at Nora's statement, and at the total deposits line at the bottom. Do they add up?"
   - Follow-up: "Which log entry is the money connected to?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`transfers.test.ts` has a test called 'a frozen or empty source moves nothing', and it passes. Why didn't the tests catch this, and what test would you add?"
7. **Design.** "In a real bank, how would you make sure a transfer never half-happens?"

## Answer key

1. `TransferService.transfer` (transfers.ts) rejects non-positive amounts (`RangeError`), same-account transfers and unknown accounts (`Error`) by throwing. Then, in one `try`: `limits.check(sourceId, cents, day)` (throws `LimitExceeded`; `day` is the date part of `at`), `source.withdraw(cents)` (throws `AccountFrozen` / `InsufficientFunds`, both subclasses of `AccountError`), `target.deposit(cents)` (throws `AccountFrozen`). Any of those errors → a `FAILED` log entry with the message, returned; any other error is thrown on. On success it calls `limits.record` with the amount for that day and logs `DONE`.
2. Balances live only in the `Account` objects (accounts.ts), in cents: a private `balance` field that only `withdraw` and `deposit` change, read through `balanceCents`. `TransactionLog` (txlog.ts) records every attempt with `DONE`/`FAILED`; it never changes balances. `statementLines` (statements.ts) starts from the opening balance and applies only `DONE` entries for the account (out = negative) with a running balance; `render` then prints the **account's actual balance** as the closing balance.
3. Nora's day limit is $1,000 (`new DailyLimits(1_000_00)`). Only T001 ($450, DONE) reached `record` for A-100 on Sep 14; T003 failed, so its $300 never did. `remaining` = 1000 − 450 = $550 and 600 > 550 → `LimitExceeded`, logged as FAILED, nothing withdrawn.
4. **Bug:** in `transfer`, the withdraw and the deposit share one `try`, and the `catch` assumes nothing happened. In T003 (Nora → Pia, $300) `source.withdraw` succeeds, then `target.deposit` throws `AccountFrozen` (Pia's account is frozen); the error is caught and logged as FAILED, but Nora's $300 is **never put back**. The money disappears: the log says FAILED, the statement (which skips FAILED entries) runs 2,500 → 2,050 → 1,450, yet the closing balance is $1,150.00; Pia still has $1,200; total deposits fall from $4,800.00 to $4,500.00. Three modules are involved: accounts.ts throws from `deposit`, transfers.ts swallows it after a half-done transfer, statements.ts trusts the log for the lines and the account for the closing balance.
5. **Accepted fixes:** undo the withdrawal when the deposit fails: wrap `target.deposit` in its own `try`, and in its `catch` call `source.deposit(cents)` then `throw error` again (or log FAILED there); or check that both accounts can take part before moving any money (`if (target.frozen) throw new AccountFrozen(...)` before `withdraw`, inside the `try`), ideally plus the rollback. Not a fix: hiding FAILED entries differently in the statement, computing the closing balance from the lines (that hides the missing money), or swapping the order to deposit first (then the *source* errors leave money created from nothing).
6. The only frozen-account test has the frozen account as the **source**: `withdraw` throws first, so nothing has moved yet when the `catch` runs. Insufficient funds and the limit also fail before any money moves. No test fails on the **target** side. Add: transfer to a frozen account → `FAILED`, and both balances unchanged (or: the sum of all balances is unchanged after any transfer).
7. Good answers: make the transfer atomic: a database transaction (both updates commit or neither does); validate everything before changing anything; double-entry bookkeeping where balances are derived from the ledger, so a transfer is one record with both legs; invariant checks (total money is constant) in tests and monitoring; idempotent retries with a transfer id.

## Hints

- Q3 → H1: "Which entries for A-100 on Sep 14 reached `limits.record`?" H2: "What happened to the $300 of T003 in `DailyLimits`?"
- Q4 → H1: "Add up Nora's statement lines yourself, then compare with the closing balance. Which failed transfer would explain the difference?" H2: "In T003, which of the three calls in the `try` succeeded before the error?"
- Q6 → H1: "In the frozen-account test, which account is frozen: the source or the target?" H2: "In each failing test, has any money moved yet when the error is thrown?"

## Common mistakes

- Blaming the statement or `render` (the closing balance "should be" $1,450.00): the statement is honest; the account really lost $300.
- Blaming the daily limit for T004: $550 left is correct, since T003 never reached `record`.
- Fixing only the log status (e.g. logging T003 as DONE): Pia never got the money.
- Deposit-first as a fix: it moves the same problem to the source side.
