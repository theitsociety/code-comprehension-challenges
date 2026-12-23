# 54 · Currency wallet — TypeScript · Hard

**Pitch:** A multi-currency wallet: balances in several currencies, exchanges quoted with a locked rate and fee, then confirmed, and a statement per currency.

## Question plan

1. **Entry point and flow.** "An exchange is two calls in `main`: `desk.quote(...)` and later `desk.confirm(...)`. What does each one do, and which files do they touch?"
2. **Data model.** "What does a `Quote` hold? Where do its rate and the amount you'll receive come from, and when are they worked out?"
3. **Trace.** "Q3 is never confirmed. Walk me through what happens at 10:31:30, and what the wallet looks like afterwards."
   - Follow-up: "And Q2: where do the 1.00 EUR fee and the 32,797 JPY come from?"
4. **Bug.** "Look at Q1: the quote line, then the confirmation line. The README says a quote locks the rate for 60 seconds. Is the wallet doing that?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`exchange.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `ExchangeDesk.quote(source, target, amount, now)` (exchange.ts) takes the amount in the minor unit (cents), computes the fee (0.5% of the amount, rounded, but at least `MIN_FEE[source]`), builds a `Quote` with `rates: this.book.table` and `expiresAt` = now + 60 s, and stores it in the `quotes` Map. `confirm(wallet, quoteId, now)` takes the quote out of the Map, throws `QuoteExpired` if `now > quote.expiresAt`, then `wallet.withdraw(amount, source, ...)` (may throw `InsufficientFunds`) and `wallet.receive(received, target, ...)` with `received = amountToReceive(quote)`. Both wallet calls go through the private `Wallet.post`, which updates `balances` and adds a `StatementLine` with the running balance (statement.ts).
2. `Quote`: id, source, target, amount, fee, `rates` (an object: currency → units per USD), `expiresAt`. `rateOf(quote)` and `amountToReceive(quote)` are **computed when they're called**, from `quote.rates`: the rate is `rates[target] / rates[source]`, and the amount to receive is (amount − fee) × rate, rounded to the target's minor unit with `toMinor`. Nothing about the result is stored at quote time; the quote relies on `rates` staying as it was. `rates` is whatever `RateBook.table` returned, which is the book's own `perUsd` object (not a copy).
3. Q3 is quoted at 10:30:00, so `expiresAt` = 10:31:00. At 10:31:30 `confirm` removes it from `quotes` and throws `QuoteExpired` ("Q3 expired at 10:31:00") before touching the wallet; `main` prints it. USD stays at 500.00, no GBP balance, no statement line, and Q3 can't be retried (it was removed; a second `confirm` would throw "no open quote Q3"). Q2: 0.5% of 200 EUR = 1.00 EUR, equal to the minimum, so fee 1.00; rate = 150.80 / 0.9150 = 164.8087; (200 − 1) × 164.8087 = 32,796.9 → 32,797 JPY (0 decimals).
4. **Bug:** the quote doesn't lock anything: `ExchangeDesk.quote` stores `this.book.table` in the quote, and the `RateBook.table` getter returns the live `perUsd` object itself. `RateBook.publish` then updates that same object **in place** (`Object.assign`) at 10:05:20, and `amountToReceive(quote)` reads the rates again at confirm time (10:05:40, still within the 60 s). So Q1 was shown as 500 USD → 457.70 EUR at rate 0.92, but Lena received 455.21 EUR at the new rate 0.915; her EUR statement and balance (255.21 after Q2) are 2.49 EUR short. Three pieces work together: aliasing (rates.ts → exchange.ts), in-place update (rates.ts), and lazy calculation in `amountToReceive` (exchange.ts).
5. **Accepted fixes:** snapshot the rates when quoting: `rates: { ...this.book.table }` in `ExchangeDesk.quote`. Or make `RateBook.table` return `{ ...this.perUsd }`. Or store the computed `rate` / receive amount in the `Quote` at quote time. Also acceptable: `publish` builds a new object (`this.perUsd = { ...this.perUsd, ...perUsd }`) so old references keep the old rates, though a copy at the point of use is more robust. Not a fix: re-quoting at confirm time, or rejecting confirms after any rate update (that's a different product decision, and still leaves the alias), and also not: typing `rates` as `Readonly<Rates>` (that's only a compile-time promise, the object is still shared).
6. Every test quotes and confirms with no `publish` in between, so the live object and a snapshot are identical. Add: quote USD → EUR, `book.publish({ EUR: 0.915 }, ...)`, confirm within 60 s → received == the quoted 457.70 and EUR balance == 457.70. Bonus: a new quote after the update does use the new rate.

## Hints

- Q2 → H1: "Is the amount to receive a stored value or a calculation? When does `amountToReceive` run?" H2: "Where does `quote.rates` come from?"
- Q3 → H1: "What's `expiresAt` for Q3?" H2: "What does `confirm` do before the expiry check, and is anything written to the wallet?"
- Q4 → H1: "Which rate was used for the confirmation: 0.92 or 0.915? What happened between the two lines?" H2: "Is `quote.rates` a copy of the rate book's table, or the same object? What does `publish` do to it?"

## Common mistakes

- Blaming the fee or rounding: 2.50 USD fee is the same in both; the difference is exactly the rate change (497.50 × 0.005 ≈ 2.49).
- Saying the expiry check is wrong: Q1 was confirmed 40 s after quoting, well inside 60 s; the expiry works (Q3).
- Thinking "rates changed, so a different amount is fine": the README and `QUOTE_TTL_MS` say the rate is locked for 60 seconds.
- A fix that copies the rates in `confirm` instead of in `quote`: by then they've already changed.
