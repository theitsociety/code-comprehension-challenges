# 33 · Online auction — Python · Medium

**Pitch:** A small online auction house: bids with minimum increments, a secret reserve price, and a winner when the auction closes.

## Question plan

1. **Entry point and flow.** "Follow one bid: what happens from `house.bid(lot, bidder, amount)` until it's accepted or rejected?"
2. **Data model.** "What state does an `Auction` keep? Where do the bids live, and how is the high bid found?"
   - Follow-up: "What is the `bids` parameter of `Auction.__init__` for?"
3. **Trace.** "Anna's $62 bid on the bicycle is rejected. Walk me through why the minimum is $65."
4. **Bug.** "Look at the bids on the lamp and the poster, and at the results. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_auction.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `AuctionHouse.bid(lot, bidder, amount)` (house.py) → looks up the `Auction` in `self.lots` → `auction.place(bidder, amount)` (auction.py): rejects if closed, rejects if `amount < minimum_bid()`, else appends a `Bid` to `self.bids`. `bid` catches `BidRejected`, writes a log line and returns False/True. At the end `close_all` → `Auction.close()` for each lot → `Result` (winner only if the high bid ≥ reserve).
2. `lot`, `title`, `start_price`, `reserve`, `bids` (a list of `Bid`, in order), `open`. `high_bid` is the **last** bid in the list (valid because every accepted bid must be higher than the previous one). `minimum_bid` is `start_price` with no bids, else high bid + `min_increment(high)` (increments.py). The `bids` parameter is for restoring a saved auction; it defaults to `[]`.
3. Bicycle bids so far: anna 50, ben 60. `high_bid` = ben's 60 → `min_increment(60)`: 60 < 100 → step 5 → minimum 65. 62 < 65 → `BidRejected("minimum bid is $65")`, logged as rejected.
4. **Bug:** `Auction.__init__(..., bids: list[Bid] = [])` (auction.py) has a **mutable default argument**. The `[]` is created once, when the function is defined, and every `Auction` built without `bids` (all of them, since `AuctionHouse.open_lot` in house.py doesn't pass it) stores **the same list** in `self.bids`. So all lots share one bid list: after anna's $130 on the bicycle, the lamp's and the poster's high bid is also anna's $130. In the output, cara's $25 and dev's $35 on the lamp and ben's $15 on the poster are rejected with "minimum bid is $140", and the lamp is "sold to anna for $130" though anna never bid on it. Expected: both lamp bids and the poster bid accepted, lamp sold to dev for $35, poster not sold (reserve $200).
5. **Accepted fixes:** `bids: list[Bid] | None = None` and `self.bids = list(bids) if bids else []` (copying also avoids sharing the caller's list). `self.bids = bids if bids is not None else []` is acceptable too. Alternative: `open_lot` passes `bids=[]` explicitly: works, but leaves the trap for the next caller; mention it as weaker. NOT a fix: changing `high_bid` to `max(...)` or changing the increments; resetting `bids` in `close()`.
6. The `Auction` tests always pass their **own** `bids` list, and the house test opens only **one** lot, so the shared default list never shows up. Add: open two lots in one house, bid $130 on the first, assert the second's `minimum_bid()` is still its start price, a bid on it is accepted, and the first lot's bids contain only its own bidders.

## Hints

- Q3 → H1: "Which bid is the high bid at that moment?" H2: "Look at `min_increment` with that amount."
- Q4 → H1: "Why would the lamp, which starts at $20 and has no bids, have a minimum of $140?" H2: "When is the default value `[]` in `Auction.__init__` created, and how many lots use it?"

## Common mistakes

- Blaming `min_increment`: $140 is exactly $130 + $10, so the increments are fine; the high bid is the wrong one.
- Blaming `AuctionHouse.lots` or the lot ids: each lot is a separate `Auction` object; only their `bids` list is shared.
- Fixing `high_bid` with `max(...)`: the lots would still share all bids.
