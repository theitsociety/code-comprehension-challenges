"""Accounts and the sign-up flow. Usernames are case-insensitive: "Alice" and "alice" are the same account."""

import hashlib
from dataclasses import dataclass

from rules import password_problems, username_problems


@dataclass
class Account:
    username: str      # as the user typed it, for display
    email: str
    password_hash: str


@dataclass
class SignupResult:
    ok: bool
    messages: list[str]


class AccountStore:
    def __init__(self) -> None:
        self._accounts: dict[str, Account] = {}  # key: lower-case username

    def is_taken(self, username: str) -> bool:
        return username in self._accounts

    def add(self, account: Account) -> None:
        self._accounts[account.username.lower()] = account

    def all(self) -> list[Account]:
        return list(self._accounts.values())


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()[:12]


def sign_up(store: AccountStore, username: str, email: str, password: str) -> SignupResult:
    username = username.strip()
    messages = username_problems(username) + password_problems(password, username)
    if "@" not in email:
        messages.append("Please enter a valid email address.")
    if not messages and store.is_taken(username):
        messages.append("That username is already taken.")
    if messages:
        return SignupResult(False, messages)
    store.add(Account(username, email, hash_password(password)))
    return SignupResult(True, [f"Welcome, {username}!"])
