# 33 · Online auction — TypeScript · Medium

**Pitch:** A small online auction house: bids with minimum increments, a secret reserve price, and a winner when the auction closes.

## Question plan

1. **Entry point and flow.** "Follow one bid: what happens from `house.bid(lot, bidder, amount)` until it's accepted or rejected?"
2. **Data model.** "What state does an `Auction` keep? Where do the bids live, and how is the high bid found?"
   - Follow-up: "What is the `bids` parameter of the `Auction` constructor for?"
3. **Trace.** "Anna's $62 bid on the bicycle is rejected. Walk me through why the minimum is $65."
4. **Bug.** "Look at the bids on the lamp and the poster, and at the results. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`auction.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `AuctionHouse.bid(lot, bidder, amount)` (house.ts) → looks up the `Auction` in `this.lots` → `auction.place(bidder, amount)` (auction.ts): rejects if closed, rejects if `amount < this.minimumBid()`, else pushes a `Bid` onto `this.bids`. `bid` catches `BidRejected`, writes a log line and returns false/true (any other error is thrown on). At the end `closeAll` → `Auction.close()` for each lot → `Result` (winner only if the high bid ≥ reserve).
2. `lot`, `title`, `startPrice`, `reserve`, `bids` (an array of `Bid`, in order), `open`. `highBid` is the **last** bid in the array (valid because every accepted bid must be higher than the previous one). `minimumBid` is `startPrice` with no bids, else high bid + `minIncrement(high.amount)` (increments.ts). The `bids` parameter is for restoring a saved auction; it defaults to `NO_BIDS`, an empty array declared at the top of the file.
3. Bicycle bids so far: anna 50, ben 60. `highBid` = ben's 60 → `minIncrement(60)`: 60 < 100 → step 5 → minimum 65. 62 < 65 → `BidRejected("minimum bid is $65")`, logged as rejected.
4. **Bug:** the `Auction` constructor (auction.ts) uses a **shared mutable default**: `bids: Bid[] = NO_BIDS`. `NO_BIDS` is one array, created once when the module loads, and every `Auction` built without `bids` (all of them, since `AuctionHouse.openLot` in house.ts doesn't pass it) stores **that same array** in `this.bids`. `place` then pushes into it, so `NO_BIDS` doesn't stay empty and all lots share one list of bids (`const` only protects the variable, not the contents of the array): after anna's $130 on the bicycle, the lamp's and the poster's high bid is also anna's $130. In the output, cara's $25 and dev's $35 on the lamp and ben's $15 on the poster are rejected with "minimum bid is $140", and the lamp is "sold to anna for $130" though anna never bid on it. Expected: both lamp bids and the poster bid accepted, lamp sold to dev for $35, poster not sold (reserve $200).
5. **Accepted fixes:** `this.bids = [...bids];` in the constructor (copying also avoids sharing the caller's array), or a fresh default: `bids: Bid[] = []` instead of `NO_BIDS` (in TypeScript a default value written in the parameter list is evaluated again on every call, so each auction gets its own array). Doing both is best. Alternative: `openLot` passes `[]` explicitly: works, but leaves the trap for the next caller; mention it as weaker. NOT a fix: changing `highBid` to a `Math.max(...)` over the bids or changing the increments; resetting `bids` in `close()`. Typing the constant as `readonly Bid[]` is a nice extra: passing it as `Bid[]` would then be a compile error.
6. The `Auction` tests always pass their **own** `bids` array, and the house test opens only **one** lot, so the shared default array never shows up. Add: open two lots in one house, bid $130 on the first, assert the second's `minimumBid()` is still its start price, a bid on it is accepted, and the first lot's bids contain only its own bidders.

## Hints

- Q3 → H1: "Which bid is the high bid at that moment?" H2: "Look at `minIncrement` with that amount."
- Q4 → H1: "Why would the lamp, which starts at $20 and has no bids, have a minimum of $140?" H2: "When is the array that the constructor uses as the default for `bids` created, and how many lots use it?"

## Common mistakes

- Blaming `minIncrement`: $140 is exactly $130 + $10, so the increments are fine; the high bid is the wrong one.
- Blaming `AuctionHouse.lots` or the lot ids: each lot is a separate `Auction` object; only their `bids` array is shared.
- Fixing `highBid` with `Math.max(...)`: the lots would still share all bids.
- Saying "a default like `= []` is shared between calls": not in TypeScript, it is evaluated on every call; the sharing comes from the constant outside the class.
