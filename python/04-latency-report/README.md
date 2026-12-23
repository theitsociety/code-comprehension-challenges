# 04 · Latency report (medium)

A small log-analysis tool: it parses access logs, groups requests by endpoint, computes p50/p95 latency and error
rate, and flags SLO breaches. `main.py` runs it on `sample.log`.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then tell Smarty you're ready: it will ask you questions one at a time.
