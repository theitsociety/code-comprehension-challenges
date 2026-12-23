"""Groups concrete paths into route templates, so /api/orders/17 and /api/orders/18 count as one endpoint."""

import re

_ID = re.compile(r"/\d+(?=/|$)")


def route_of(method: str, path: str) -> str:
    return f"{method} {_ID.sub('/:id', path)}"
