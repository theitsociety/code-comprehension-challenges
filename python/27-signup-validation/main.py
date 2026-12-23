"""Replays a morning of sign-ups for a small community site."""

from accounts import AccountStore, sign_up


def main() -> None:
    store = AccountStore()
    attempts = [
        ("alice", "alice@example.com", "sunflower42"),
        ("bo", "bo@example.com", "short1"),
        ("9lives", "cats.example.com", "catsandcats"),
        ("charlie_d", "charlie@example.com", "charlie_d2024"),
        ("charlie_d", "charlie@example.com", "pianoforte77"),
        ("dana", "dana@example.com", "correcthorse9"),
        ("Alice", "mallory@example.net", "letmein12345"),
        ("alice", "alice2@example.com", "anotherpass8"),
    ]
    for username, email, password in attempts:
        result = sign_up(store, username, email, password)
        status = "OK  " if result.ok else "FAIL"
        print(f"{status} {username!r:12} {' '.join(result.messages)}")

    print("\naccounts:")
    for account in store.all():
        print(f"  {account.username:10} {account.email:22} {account.password_hash}")


if __name__ == "__main__":
    main()
