import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { AddressBook } from './address-book.ts';
import { Contact } from './contacts.ts';

describe('address book', () => {
  let book: AddressBook;

  beforeEach(() => {
    book = new AddressBook();
  });

  test('the same email in any case is merged and fills the phone', () => {
    book.add(new Contact('Ana Lima', 'ana@example.com'));
    book.add(new Contact('Ana L.', 'ANA@example.com', '415-555-0101'));
    assert.deepEqual(book.mergeDuplicates(), ['Ana L.']);
    assert.equal(book.contacts.length, 1);
    assert.equal(book.contacts[0].phone, '415-555-0101');
  });

  test('the same phone is merged when there is no email', () => {
    book.add(new Contact('Chloe', '', '(415) 555-0199', ['gym']));
    book.add(new Contact('Chloe Park', '', '+1 415.555.0199', ['friends']));
    book.mergeDuplicates();
    assert.equal(book.contacts.length, 1);
    assert.deepEqual(book.contacts[0].tags, new Set(['gym', 'friends']));
  });

  test('search matches a tag', () => {
    book.add(new Contact('Dana Reyes', '', '', ['work']));
    book.add(new Contact('Ben Carter', '', '', ['family']));
    assert.deepEqual(book.search('work').map((c) => c.name), ['Dana Reyes']);
  });

  test('search ignores case', () => {
    book.add(new Contact('Ana Lima'));
    assert.equal(book.search('ANA').length, 1);
  });
});
