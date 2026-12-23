# 05 · Job scheduler (hard)

A tiny background-job scheduler: a time-ordered queue, a worker on a simulated clock, retries with exponential
backoff. `main.py` runs a nightly batch where some jobs fail at first.

Run it: `python3 main.py` · tests: `python3 -m unittest` (Python 3.10+, no dependencies).

You have about **3 minutes to read the code**. Then tell Smarty you're ready: it will ask you questions one at a time.
