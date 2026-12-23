# 03 · Catalog cache (medium)

The read side of a small shop: product listings come from a slow database, with an LRU + TTL cache in front.
`main.py` simulates a few storefront visits.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then tell Smarty you're ready: it will ask you questions one at a time.
