"""Username and password rules. Each check returns a list of messages for the user (empty = fine)."""

import string

USERNAME_MIN, USERNAME_MAX = 3, 20
PASSWORD_MIN = 10
USERNAME_CHARS = set(string.ascii_letters + string.digits + "_")


def username_problems(username: str) -> list[str]:
    problems = []
    if not USERNAME_MIN <= len(username) <= USERNAME_MAX:
        problems.append(f"Username must be {USERNAME_MIN}-{USERNAME_MAX} characters long.")
    if set(username) - USERNAME_CHARS:
        problems.append("Username can only use letters, digits and _.")
    if username and not username[0].isalpha():
        problems.append("Username must start with a letter.")
    return problems


def password_problems(password: str, username: str) -> list[str]:
    problems = []
    if len(password) < PASSWORD_MIN:
        problems.append(f"Password must be at least {PASSWORD_MIN} characters.")
    if not any(c.isdigit() for c in password):
        problems.append("Password needs at least one digit.")
    if not any(c.isalpha() for c in password):
        problems.append("Password needs at least one letter.")
    if username and username.lower() in password.lower():
        problems.append("Password can't contain your username.")
    return problems
