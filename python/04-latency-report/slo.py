"""Service-level objectives: an endpoint breaches its SLO if p95 latency or error rate is over the limit."""

P95_LIMIT_MS = 1000
ERROR_RATE_LIMIT = 0.05


def breaches(report: dict[str, dict]) -> list[str]:
    out = []
    for route, s in sorted(report.items()):
        if s["p95"] > P95_LIMIT_MS:
            out.append(f"{route}: p95 {s['p95']:.0f}ms > {P95_LIMIT_MS}ms")
        if s["error_rate"] > ERROR_RATE_LIMIT:
            out.append(f"{route}: error rate {s['error_rate']:.0%} > {ERROR_RATE_LIMIT:.0%}")
    return out
