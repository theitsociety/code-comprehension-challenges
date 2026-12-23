# 54 · Currency wallet (hard)

A multi-currency wallet app: you hold balances in several currencies and exchange between them. An exchange is
two steps: you ask for a quote (rate and fee locked for 60 seconds), then confirm it. Every movement shows up on
the statement of that currency. `main.ts` plays one morning of deposits, quotes, rate updates and exchanges, then
prints the statements.

Run it: `node main.ts` · tests: `node --test` (Node.js 22.18+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
