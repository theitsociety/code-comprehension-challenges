# 54 · Currency wallet — Python · Hard

**Pitch:** A multi-currency wallet: balances in several currencies, exchanges quoted with a locked rate and fee, then confirmed, and a statement per currency.

## Question plan

1. **Entry point and flow.** "An exchange is two calls in `main`: `desk.quote(...)` and later `desk.confirm(...)`. What does each one do, and which files do they touch?"
2. **Data model.** "What does a `Quote` hold? Where do its rate and the amount you'll receive come from, and when are they worked out?"
3. **Trace.** "Q3 is never confirmed. Walk me through what happens at 10:31:30, and what the wallet looks like afterwards."
   - Follow-up: "And Q2: where do the 1.00 EUR fee and the 32,797 JPY come from?"
4. **Bug.** "Look at Q1: the quote line, then the confirmation line. The README says a quote locks the rate for 60 seconds. Is the wallet doing that?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_exchange.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `ExchangeDesk.quote(source, target, amount, now)` (exchange.py) rounds the amount with `money.to_amount`, computes the fee (`max(amount × 0.5%, MIN_FEE[source])`), builds a `Quote` with `rates=self.book.table` and `expires_at = now + 60 s`, and stores it in `self.quotes`. `confirm(wallet, quote_id, now)` pops the quote, raises `QuoteExpired` if `now > expires_at`, then `wallet.withdraw(amount, source, ...)` (may raise `InsufficientFunds`) and `wallet.receive(quote.receive(), target, ...)`. Both wallet calls go through `Wallet._post`, which updates `balances` and adds a `StatementLine` with the running balance (statement.py).
2. `Quote`: id, source, target, amount, fee, `rates` (a dict currency → units per USD), `expires_at`. The `rate` property and `receive()` are **computed when they're called**, from `self.rates`: `rate = rates[target] / rates[source]`, `receive() = to_amount((amount − fee) × rate, target)`. Nothing about the result is stored at quote time; the quote relies on `rates` staying as it was. `rates` is whatever `RateBook.table` returned, which is the book's own `_per_usd` dict (not a copy).
3. Q3 is quoted at 10:30:00, so `expires_at` = 10:31:00. At 10:31:30 `confirm` pops it from `quotes` and raises `QuoteExpired("Q3 expired at 10:31:00")` before touching the wallet; `main` prints it. USD stays at 500.00, no GBP balance, no statement line, and Q3 can't be retried (it was popped). Q2: 0.5% of 200 EUR = 1.00 EUR, equal to the minimum, so fee 1.00; rate = 150.80 / 0.9150 = 164.8087; (200 − 1) × 164.8087 = 32,796.9 → 32,797 JPY (0 decimals).
4. **Bug:** the quote doesn't lock anything: `ExchangeDesk.quote` stores `self.book.table` in the quote, and `RateBook.table` returns the live `_per_usd` dict itself. `RateBook.publish` then updates that same dict **in place** at 10:05:20, and `Quote.receive()` reads the rates again at confirm time (10:05:40, still within the 60 s). So Q1 was shown as 500 USD → 457.70 EUR at rate 0.92, but Lena received 455.21 EUR at the new rate 0.915; her EUR statement and balance (255.21 after Q2) are 2.49 EUR short. Three pieces work together: aliasing (rates.py → exchange.py), in-place update (rates.py), and lazy calculation in `Quote` (exchange.py).
5. **Accepted fixes:** snapshot the rates when quoting: pass `dict(self.book.table)` instead of `self.book.table` to `Quote(...)` in `ExchangeDesk.quote`. Or make `RateBook.table` return `dict(self._per_usd)`. Or store the computed `rate` / receive amount in the `Quote` at quote time. Also acceptable: `publish` builds a new dict (`self._per_usd = {**self._per_usd, **new}`) so old references keep the old rates, though a copy at the point of use is more robust. Not a fix: re-quoting at confirm time, or rejecting confirms after any rate update (that's a different product decision, and still leaves the alias).
6. Every test quotes and confirms with no `publish` in between, so the live dict and a snapshot are identical. Add: quote USD → EUR, `book.publish({"EUR": "0.9150"}, at)`, confirm within 60 s → received == the quoted 457.70 and EUR balance == 457.70. Bonus: a new quote after the update does use the new rate.

## Hints

- Q2 → H1: "Is `receive()` a stored value or a calculation? When does it run?" H2: "Where does `quote.rates` come from?"
- Q3 → H1: "What's `expires_at` for Q3?" H2: "What does `confirm` do before the expiry check, and is anything written to the wallet?"
- Q4 → H1: "Which rate was used for the confirmation: 0.92 or 0.915? What happened between the two lines?" H2: "Is `quote.rates` a copy of the rate book's table, or the same object? What does `publish` do to it?"

## Common mistakes

- Blaming the fee or rounding: 2.50 USD fee is the same in both; the difference is exactly the rate change (497.50 × 0.005 ≈ 2.49).
- Saying the expiry check is wrong: Q1 was confirmed 40 s after quoting, well inside 60 s; the expiry works (Q3).
- Thinking "rates changed, so a different amount is fine": the README and `QUOTE_TTL` say the rate is locked for 60 seconds.
- A fix that copies the rates in `confirm` instead of in `quote`: by then they've already changed.
