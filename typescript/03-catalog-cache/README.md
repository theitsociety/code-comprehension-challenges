# 03 · Catalog cache (medium)

The read side of a small shop: product listings come from a slow database, with an LRU + TTL cache in front.
`main.ts` simulates a few storefront visits.

Run it: `node main.ts` · tests: `node --test` (Node.js 22.18+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
