"""Replies come in for Mia's birthday dinner (10 seats); one guest changes their reply."""

from event import Event, EventFull

REPLIES = [
    ("Alice", True, 1),
    ("Bob", True, 2),
    ("Carla", True, 0),
    ("Bob", True, 0),  # Bob's partner and kid can't make it after all
    ("Femi", False, 0),
    ("Dan", True, 2),
    ("Erin", True, 1),
]


def main() -> None:
    dinner = Event("Mia's 30th birthday dinner", capacity=10)
    for name, allowed in [("Alice", 1), ("Bob", 2), ("Carla", 0), ("Dan", 2), ("Erin", 1), ("Femi", 0)]:
        dinner.invite(name, plus_ones_allowed=allowed)

    print(f"{dinner.title}: {dinner.capacity} seats\n")
    for name, attending, plus_ones in REPLIES:
        reply = f"yes +{plus_ones}" if attending else "no"
        try:
            dinner.rsvp(name, attending, plus_ones)
            print(f"  {name:6} {reply:7} ok       seats left: {dinner.seats_left()}")
        except EventFull as e:
            print(f"  {name:6} {reply:7} refused  ({e})")

    print("\nguest list:")
    for invitation in dinner.guest_list():
        print(f"  {invitation.name:6} party of {invitation.party_size()}")
    print(f"headcount: {dinner.headcount()} / {dinner.capacity}, seats left: {dinner.seats_left()}")


if __name__ == "__main__":
    main()
