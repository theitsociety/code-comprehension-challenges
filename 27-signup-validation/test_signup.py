import unittest

from accounts import AccountStore, sign_up
from rules import password_problems, username_problems


class RulesTest(unittest.TestCase):
    def test_good_username(self):
        self.assertEqual(username_problems("dana_k"), [])

    def test_username_rules(self):
        self.assertEqual(len(username_problems("9!")), 3)

    def test_password_cannot_contain_username(self):
        self.assertIn("Password can't contain your username.", password_problems("Dana2024xyz", "dana"))


class SignUpTest(unittest.TestCase):
    def test_sign_up_then_same_name_is_taken(self):
        store = AccountStore()
        self.assertTrue(sign_up(store, "dana", "dana@example.com", "correcthorse9").ok)
        second = sign_up(store, "dana", "other@example.com", "batterystaple1")
        self.assertFalse(second.ok)
        self.assertEqual(second.messages, ["That username is already taken."])
        self.assertEqual(len(store.all()), 1)


if __name__ == "__main__":
    unittest.main()
