import unittest
from datetime import datetime

from links import AliasTaken, LinkNotFound, LinkStore

NOW = datetime(2026, 3, 2, 9, 0)


class LinkStoreTest(unittest.TestCase):
    def setUp(self):
        self.store = LinkStore()

    def test_generated_codes_are_unique(self):
        a = self.store.shorten("https://a.example", NOW)
        b = self.store.shorten("https://b.example", NOW)
        self.assertNotEqual(a.code, b.code)

    def test_resolve_is_case_insensitive_and_counts_clicks(self):
        self.store.shorten("https://a.example", NOW, alias="promo")
        self.assertEqual(self.store.resolve("PROMO", NOW), "https://a.example")
        self.assertEqual(self.store.resolve("promo", NOW), "https://a.example")
        self.assertEqual(self.store.all_links()[0].clicks, 2)

    def test_alias_cannot_be_reused(self):
        self.store.shorten("https://a.example", NOW, alias="promo")
        with self.assertRaises(AliasTaken):
            self.store.shorten("https://b.example", NOW, alias="promo")

    def test_link_stops_working_when_it_expires(self):
        self.store.shorten("https://a.example", NOW, alias="promo", expires=datetime(2026, 3, 3))
        with self.assertRaises(LinkNotFound):
            self.store.resolve("promo", datetime(2026, 3, 3))


if __name__ == "__main__":
    unittest.main()
