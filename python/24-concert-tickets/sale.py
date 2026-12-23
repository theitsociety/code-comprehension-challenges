"""Sale phases and rules: presale with a code first, then general sale."""

from dataclasses import dataclass
from datetime import datetime


class SaleError(Exception):
    pass


@dataclass(frozen=True)
class SaleConfig:
    presale_opens: datetime
    general_opens: datetime
    presale_codes: frozenset[str]
    per_customer_limit: int = 4
    hold_minutes: int = 10


def phase_at(config: SaleConfig, moment: datetime) -> str:
    if moment < config.presale_opens:
        return "closed"
    if moment < config.general_opens:
        return "presale"
    return "general"


def check_access(config: SaleConfig, moment: datetime, code: str | None) -> None:
    phase = phase_at(config, moment)
    if phase == "closed":
        raise SaleError("the sale hasn't started")
    if phase == "presale" and code not in config.presale_codes:
        raise SaleError("presale needs a valid fan-club code")
