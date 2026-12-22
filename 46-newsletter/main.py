"""One week of the community newsletter, then the send list for issue #12."""

from datetime import date

from issues import Issue, awaiting_confirmation, recipients
from subscribers import SubscriberList


def main() -> None:
    people = SubscriberList()

    people.subscribe("ana.silva@example.com", "Ana", {"events", "jobs"}, date(2026, 3, 2))
    people.subscribe("Mia.Chen@Example.com", "Mia", {"events"}, date(2026, 3, 2))
    people.subscribe("omar@example.org", "Omar", {"jobs"}, date(2026, 3, 3))
    people.subscribe("lee.k@example.com", "Lee", {"events"}, date(2026, 3, 4))
    people.subscribe("zoe@example.net", "Zoe", {"mentoring"}, date(2026, 3, 5))
    people.subscribe("raj@example.com", "Raj", {"events"}, date(2026, 3, 6))

    for email in ["ana.silva@example.com", "mia.chen@example.com", "omar@example.org",
                  "lee.k@example.com", "zoe@example.net"]:
        people.confirm(email)

    # Unsubscribe links carry the address exactly as it was typed at sign-up.
    print("Mia clicks unsubscribe: Mia.Chen@Example.com")
    people.unsubscribe("Mia.Chen@Example.com")
    print("Omar clicks unsubscribe: omar@example.org")
    people.unsubscribe("omar@example.org")

    # Omar changes his mind and signs up again the next day.
    people.subscribe("omar@example.org", "Omar", {"jobs"}, date(2026, 3, 7))

    issue = Issue(number=12, send_on=date(2026, 3, 9), sections={"events", "jobs"})
    send_list = recipients(issue, people)
    print(f"\nIssue #{issue.number} ({', '.join(sorted(issue.sections))}) goes to {len(send_list)} people:")
    for s in send_list:
        print(f"  {s.email:24} {s.name:6} follows {', '.join(sorted(s.sections))}")

    print("\nStill waiting to confirm:")
    for s in awaiting_confirmation(people, issue.send_on):
        print(f"  {s.email:24} signed up {s.signed_up}")


if __name__ == "__main__":
    main()
