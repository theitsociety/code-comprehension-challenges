"""Short codes: a counter written in base 36, so codes are short and never repeat."""

ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz"
RESERVED = {"admin", "api", "login", "stats"}


def encode(number: int) -> str:
    if number == 0:
        return ALPHABET[0]
    digits = []
    while number:
        number, rest = divmod(number, len(ALPHABET))
        digits.append(ALPHABET[rest])
    return "".join(reversed(digits))


def is_valid_alias(alias: str) -> bool:
    """3-30 letters, digits or dashes, and not one of the site's own paths."""
    return (
        3 <= len(alias) <= 30
        and alias.replace("-", "").isalnum()
        and alias.lower() not in RESERVED
    )
