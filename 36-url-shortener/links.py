"""Stores short links and resolves them.

Codes are case-insensitive: people retype them from posters and slides, so go/Dinner and go/dinner
must lead to the same place.
"""

import itertools
from dataclasses import dataclass
from datetime import datetime

from codes import encode, is_valid_alias


class AliasTaken(Exception):
    pass


class LinkNotFound(Exception):
    pass


@dataclass
class Link:
    code: str
    target: str
    created: datetime
    expires: datetime | None = None
    clicks: int = 0

    def is_expired(self, now: datetime) -> bool:
        return self.expires is not None and now >= self.expires


def _key(code: str) -> str:
    return code.lower()


class LinkStore:
    def __init__(self) -> None:
        self._links: dict[str, Link] = {}
        self._counter = itertools.count(1000)

    def shorten(
        self, target: str, now: datetime, alias: str | None = None, expires: datetime | None = None
    ) -> Link:
        if alias is not None:
            if not is_valid_alias(alias):
                raise ValueError(f"invalid alias: {alias!r}")
            if alias in self._links:
                raise AliasTaken(alias)
            code = alias
        else:
            code = self._next_free_code()
        link = Link(code, target, created=now, expires=expires)
        self._links[_key(code)] = link
        return link

    def _next_free_code(self) -> str:
        while True:
            code = encode(next(self._counter))
            if _key(code) not in self._links:
                return code

    def resolve(self, code: str, now: datetime) -> str:
        """Returns the target URL and counts the click."""
        link = self._links.get(_key(code))
        if link is None or link.is_expired(now):
            raise LinkNotFound(code)
        link.clicks += 1
        return link.target

    def all_links(self) -> list[Link]:
        return list(self._links.values())
