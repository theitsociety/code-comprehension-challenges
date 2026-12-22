# Code comprehension challenges

Small Python codebases for practising the **code comprehension** part of AI-enabled coding interviews, run with
Smarty in the IT Society Discord (#ai-engineering).

| Folder | Topic | Level |
|---|---|---|
| `01-rate-limiter` | Token-bucket API rate limiter | Easy |
| `02-order-inventory` | Orders, stock reservations, cancellations | Easy |
| `03-catalog-cache` | LRU + TTL cache in front of a product DB | Medium |
| `04-latency-report` | Access-log parsing, p50/p95, SLOs | Medium |
| `05-job-scheduler` | Job queue with priorities and retries | Hard |

## How a session works
1. In #ai-engineering, mention Smarty and ask for code comprehension practice.
2. Smarty opens a thread and gives you a folder. Download it (`git clone` this repo, or download the ZIP) and run
   `python3 main.py` and `python3 -m unittest` inside the folder. Python 3.10+, no dependencies.
3. Take about 3 minutes to orient yourself, then say **ready**. Smarty asks questions one at a time, like an
   interviewer: structure, entry point, data model, data flow, a bug, and its fix. About 10–15 minutes.
4. You get structured feedback, and can keep asking "why?" in the thread.

Tip: narrate what you notice, use real class and function names, and back every claim with the code. Using an AI
assistant is fine, as in real AI-enabled interviews, but verify what it tells you.

Every folder contains a deliberate bug. Please don't post solutions in public channels.
