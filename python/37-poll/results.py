"""Turns ballots into counts and percentages."""

from dataclasses import dataclass

from polls import Poll


@dataclass
class OptionResult:
    option: str
    votes: int
    percent: float


def tally(poll: Poll) -> list[OptionResult]:
    counts = {option: 0 for option in poll.options}
    for choice in poll.ballots.values():
        if choice in counts:
            counts[choice] += 1
    total = len(poll.ballots)
    return [
        OptionResult(option, votes, round(100 * votes / total, 1) if total else 0.0)
        for option, votes in counts.items()
    ]


def render(poll: Poll) -> list[str]:
    lines = [f"{poll.question}  ({len(poll.ballots)} votes)"]
    for result in tally(poll):
        bar = "#" * round(result.percent / 5)
        lines.append(f"  {result.option:10} {result.votes:2}  {result.percent:5.1f}%  {bar}")
    return lines
