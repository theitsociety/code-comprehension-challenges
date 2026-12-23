# 41 · Warehouse restock (medium)

The nightly restock planner of a small warehouse: for each item it compares the stock (on hand plus already on
order) with a reorder point, and raises purchase orders with the item's supplier when stock is getting low.
`main.py` runs one planning night and prints the stock report and the purchase orders.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
