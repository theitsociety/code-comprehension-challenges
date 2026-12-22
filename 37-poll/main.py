"""Two polls in the community chat."""

from polls import AlreadyVoted, PollBoard, UnknownOption
from results import render


def cast(poll, member: str, option: str) -> None:
    try:
        poll.vote(member, option)
        print(f"  {member} voted {option!r}")
    except (AlreadyVoted, UnknownOption) as e:
        print(f"  {member}: vote not counted ({type(e).__name__}: {e})")


def main() -> None:
    board = PollBoard()

    day = board.create("Which day for the next meetup?", ["Tuesday", "Thursday", "Saturday"])
    print(f"{day.id}: {day.question}")
    cast(day, "ayse", "Thursday")
    cast(day, "mehmet", "saturday")
    cast(day, "lena", "Thursday")
    cast(day, "omar", "Sunday")
    cast(day, "ayse", "Tuesday")

    topic = board.create("Workshop topic?", ["Python", "Cloud", "Interviews"])
    print(f"\n{topic.id}: {topic.question}")
    cast(topic, "zeynep", "Interviews")
    cast(topic, "ayse", "Python")
    cast(topic, "omar", "Cloud")
    cast(topic, "lena", "interviews")

    print("\nresults:")
    for poll in board.polls.values():
        for line in render(poll):
            print(" ", line)


if __name__ == "__main__":
    main()
