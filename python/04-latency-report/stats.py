"""Latency statistics per endpoint."""

import math
from collections import defaultdict

from parser import Request
from routes import route_of


def percentile(values: list[float], p: float) -> float:
    """Nearest-rank percentile. values must be non-empty."""
    ordered = sorted(values)
    rank = max(1, math.ceil(p / 100 * len(ordered)))
    return ordered[rank - 1]


def summarize(requests: list[Request]) -> dict[str, dict]:
    by_route: dict[str, list[Request]] = defaultdict(list)
    for r in requests:
        by_route[route_of(r.method, r.path)].append(r)

    report = {}
    for route, reqs in by_route.items():
        latencies = [r.latency_ms for r in reqs]
        errors = sum(1 for r in reqs if r.status >= 500)
        report[route] = {
            "count": len(reqs),
            "p50": percentile(latencies, 50),
            "p95": percentile(latencies, 95),
            "error_rate": errors / len(reqs),
        }
    return report
