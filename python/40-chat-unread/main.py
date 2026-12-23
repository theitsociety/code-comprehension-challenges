"""A morning in the team chat."""

from badges import sidebar
from chat import ChatServer

PEOPLE = ["alice", "bob", "cem"]


def print_sidebars(server: ChatServer, title: str) -> None:
    print(f"\n[{title}]")
    for person in PEOPLE:
        cells = [f"#{name} {badge.label() or '-'}" for name, badge in sidebar(server, person)]
        print(f"  {person:6} " + "   ".join(cells))


def main() -> None:
    server = ChatServer()
    server.create_channel("C01", "general", {"alice", "bob", "cem"})
    server.create_channel("C02", "random", {"alice", "bob"})
    server.create_channel("C03", "release", {"alice", "cem"})

    server.post("bob", "#general", "Morning! Standup moved to 10:30")
    server.post("alice", "#general", "Thanks, see you there")
    server.post("cem", "#general", "@alice can you review the release notes?")
    server.post("bob", "#random", "Anyone up for lunch at the new place?")
    server.post("cem", "#release", "Build 4.2 is green")
    server.post("cem", "#release", "@here tagging the release at 14:00")
    server.post("bob", "#general", "Room changed to Atlas")
    print_sidebars(server, "09:45")

    for message in server.open_channel("alice", "#general"):
        print(f"  alice reads: {message.author}: {message.text}")
    server.open_channel("alice", "#release")
    server.open_channel("bob", "#random")
    print_sidebars(server, "10:00, after alice opened #general and #release, bob opened #random")

    server.post("alice", "#release", "Notes reviewed, all good")
    server.post("bob", "#general", "Starting in 5")
    print_sidebars(server, "10:25")


if __name__ == "__main__":
    main()
