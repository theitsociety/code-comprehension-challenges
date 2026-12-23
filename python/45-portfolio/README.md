# 45 · Stock portfolio (hard)

A small stock portfolio tracker: it records buys and sells, works out the cost basis of each sale first in,
first out (the oldest shares are sold first), and reports realized gains (from sales) and unrealized gains (on
what you still hold, at today's prices). It also has a "what if I sold?" tax preview. `main.py` replays a
year of trades and prints the year-end report.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
