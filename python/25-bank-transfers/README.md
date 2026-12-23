# 25 · Bank transfers (hard)

A small bank's transfer service. Customers move money between accounts, each account may send at most
$1,000 a day, every attempt is written to a transaction log, and statements are built from that log.
`main.py` runs two days of transfers, then prints the log, a statement and the bank's total deposits.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then say you're ready: the interviewer will ask you questions one at a time.
