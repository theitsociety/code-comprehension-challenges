"""Minimum bid increments: the higher the current bid, the bigger the step. Whole dollars."""

STEPS = [
    (100, 5),     # current bid under $100: bid at least $5 more
    (500, 10),
    (2_000, 25),
]
TOP_STEP = 50


def min_increment(current: int) -> int:
    for below, step in STEPS:
        if current < below:
            return step
    return TOP_STEP
