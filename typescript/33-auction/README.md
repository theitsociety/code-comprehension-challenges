# 33 · Online auction (medium)

A small online auction house: each lot has a starting price and a secret reserve price, every new bid must
beat the current high bid by a minimum increment, and when the auction closes the highest bidder wins if the
reserve was met. `main.ts` opens three lots, replays the evening's bids and prints the results.

Run it: `node main.ts` · tests: `node --test` (Node.js 22.18+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
