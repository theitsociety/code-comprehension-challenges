"""Plan definitions: how many requests each customer tier may burst, and how fast they recover."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Plan:
    name: str
    capacity: int          # max requests in a burst
    refill_per_sec: float  # tokens added back per second


PLANS = {
    "free": Plan("free", capacity=5, refill_per_sec=1.0),
    "pro": Plan("pro", capacity=20, refill_per_sec=5.0),
}

# Promise on the pricing page: a free customer never gets more than 5 requests through in one burst.

# Which plan each API key belongs to. Unknown keys fall back to "free".
CUSTOMERS = {
    "alice": "free",
    "bob": "free",
    "acme": "pro",
}


def plan_for(api_key: str) -> Plan:
    return PLANS[CUSTOMERS.get(api_key, "free")]
