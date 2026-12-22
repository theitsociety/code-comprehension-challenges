import unittest

from address_book import AddressBook
from contacts import Contact


class AddressBookTest(unittest.TestCase):
    def setUp(self):
        self.book = AddressBook()

    def test_same_email_in_any_case_is_merged_and_fills_the_phone(self):
        self.book.add(Contact("Ana Lima", "ana@example.com"))
        self.book.add(Contact("Ana L.", "ANA@example.com", "415-555-0101"))
        self.assertEqual(self.book.merge_duplicates(), ["Ana L."])
        self.assertEqual(len(self.book.contacts), 1)
        self.assertEqual(self.book.contacts[0].phone, "415-555-0101")

    def test_same_phone_is_merged_when_there_is_no_email(self):
        self.book.add(Contact("Chloe", phone="(415) 555-0199", tags={"gym"}))
        self.book.add(Contact("Chloe Park", phone="+1 415.555.0199", tags={"friends"}))
        self.book.merge_duplicates()
        self.assertEqual(len(self.book.contacts), 1)
        self.assertEqual(self.book.contacts[0].tags, {"gym", "friends"})

    def test_search_matches_a_tag(self):
        self.book.add(Contact("Dana Reyes", tags={"work"}))
        self.book.add(Contact("Ben Carter", tags={"family"}))
        self.assertEqual([c.name for c in self.book.search("work")], ["Dana Reyes"])

    def test_search_ignores_case(self):
        self.book.add(Contact("Ana Lima"))
        self.assertEqual(len(self.book.search("ANA")), 1)


if __name__ == "__main__":
    unittest.main()
