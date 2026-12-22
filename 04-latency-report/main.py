"""Reads an access log, prints a latency report per endpoint and the SLO breaches. Usage: python3 main.py [logfile]"""

import sys

from parser import parse_line
from slo import breaches
from stats import summarize


def main(path: str) -> None:
    with open(path) as f:
        requests = [r for r in map(parse_line, f) if r is not None]

    report = summarize(requests)
    print(f"{'endpoint':28} {'count':>5} {'p50':>8} {'p95':>8} {'errors':>7}")
    for route, s in sorted(report.items()):
        print(f"{route:28} {s['count']:5} {s['p50']:7.0f}ms {s['p95']:7.0f}ms {s['error_rate']:7.0%}")

    print("\nSLO breaches:")
    for line in breaches(report) or ["none"]:
        print(" ", line)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "sample.log")
