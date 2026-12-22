"""The weekly click report."""

from datetime import datetime

from links import Link


def click_report(links: list[Link], now: datetime) -> list[str]:
    rows = sorted(links, key=lambda link: (-link.clicks, link.code))
    lines = [f"{'code':12} {'clicks':>6}  {'status':8} target"]
    for link in rows:
        status = "expired" if link.is_expired(now) else "active"
        lines.append(f"go/{link.code:9} {link.clicks:>6}  {status:8} {link.target}")
    lines.append(f"{len(rows)} links, {sum(link.clicks for link in rows)} clicks")
    return lines
