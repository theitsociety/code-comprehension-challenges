/** Imports contacts from a laptop and a phone, merges the duplicates, then runs a few searches. */

import { AddressBook } from './address-book.ts';
import { Contact } from './contacts.ts';

const LAPTOP = [
  new Contact('Ana Lima', 'ana.lima@example.com', '+1 (415) 555-0101', ['family']),
  new Contact('Ben Ortiz', 'ben@ortiz.dev', '', ['work']),
  new Contact('Chloe Park', '', '415.555.0199', ['gym']),
  new Contact('Dana Reyes', 'dana.reyes@acme.io', '', ['work']),
];

const PHONE = [
  new Contact('Chloe Park', '', '(415) 555-0199', ['friends']),
  new Contact('Ben Carter', '', '+1 212 555 0172', ['family']),
  new Contact('Ana Lima', 'Ana.Lima@example.com', '', ['friends']),
  new Contact('Ben Ortiz', 'ben@ortiz.dev', '+1 212 555 0144'),
];

function show(contacts: Contact[]): void {
  for (const c of contacts) {
    const tags = [...c.tags].sort().join(', ');
    console.log(`  ${c.name.padEnd(11)} ${(c.email || '-').padEnd(21)} ${(c.phone || '-').padEnd(18)} [${tags}]`);
  }
}

function main(): void {
  const book = new AddressBook();
  for (const contact of [...LAPTOP, ...PHONE]) {
    book.add(contact);
  }
  console.log(`imported ${book.contacts.length} contacts`);

  const merged = book.mergeDuplicates();
  console.log(`merged ${merged.length} duplicates: ${merged.join(', ')}`);
  console.log(`\naddress book (${book.contacts.length} contacts):`);
  show(book.sortedByName());

  for (const query of ['chloe', 'ben work', 'lima family']) {
    const results = book.search(query);
    console.log(`\nsearch '${query}': ${results.length} found`);
    show(results);
  }
}

main();
