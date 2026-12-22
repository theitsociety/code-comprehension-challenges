"""Job definitions. A job is a named task with a priority; lower number = more urgent."""

from dataclasses import dataclass, field
from typing import Callable


@dataclass
class Job:
    name: str
    task: Callable[[], None]
    priority: int = 5
    max_attempts: int = 3
    attempts: int = 0
    history: list[str] = field(default_factory=list)


class TransientError(Exception):
    """Worth retrying (timeouts, 503s)."""


class PermanentError(Exception):
    """Retrying won't help (bad input)."""
