"""Turns raw access-log lines into Request records. Lines that aren't requests are skipped."""

import re
from dataclasses import dataclass

# Older services (legacy-billing) log latency in seconds ("1.8s"); everything else logs milliseconds ("120ms").
LINE = re.compile(
    r"^(?P<ts>\S+) svc=(?P<svc>\S+) method=(?P<method>[A-Z]+) path=(?P<path>\S+) "
    r"status=(?P<status>\d{3}) latency=(?P<latency>[\d.]+)(?P<unit>ms|s)$"
)


@dataclass(frozen=True)
class Request:
    ts: str
    service: str
    method: str
    path: str
    status: int
    latency_ms: float


def parse_line(line: str) -> Request | None:
    m = LINE.match(line.strip())
    if not m:
        return None
    return Request(
        ts=m["ts"],
        service=m["svc"],
        method=m["method"],
        path=m["path"],
        status=int(m["status"]),
        latency_ms=float(m["latency"]),
    )
