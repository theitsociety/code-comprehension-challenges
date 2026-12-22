"""An append-only log of what happened to orders, for customer support."""

from datetime import datetime, timezone

_LOG: list[str] = []


def record(order_id: str, event: str) -> None:
    stamp = datetime(2026, 1, 1, tzinfo=timezone.utc).strftime("%Y-%m-%d")
    _LOG.append(f"{stamp} {order_id}: {event}")


def entries() -> list[str]:
    return list(_LOG)
