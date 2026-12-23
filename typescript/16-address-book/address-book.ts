/** The address book: add contacts, search them, clean up duplicates. */

import { duplicateKey, type Contact } from './contacts.ts';

/** True if every word of the query appears in the contact's name, email or tags. */
export function matches(contact: Contact, query: string): boolean {
  const text = contact.searchableText();
  for (const word of query.trim().toLowerCase().split(/\s+/)) {
    if (text.includes(word)) {
      return true;
    }
  }
  return false;
}

export class AddressBook {
  contacts: Contact[] = [];

  add(contact: Contact): void {
    this.contacts.push(contact);
  }

  search(query: string): Contact[] {
    return this.contacts.filter((c) => matches(c, query));
  }

  /**
   * Folds each duplicate into the first record added for that person.
   *
   * Returns the names of the records that were merged away.
   */
  mergeDuplicates(): string[] {
    const kept = new Map<string, Contact>();
    const merged: string[] = [];
    for (const contact of this.contacts) {
      const key = duplicateKey(contact);
      const first = kept.get(key);
      if (first) {
        first.mergeFrom(contact);
        merged.push(contact.name);
      } else {
        kept.set(key, contact);
      }
    }
    this.contacts = [...kept.values()];
    return merged;
  }

  sortedByName(): Contact[] {
    return [...this.contacts].sort((a, b) => {
      const [x, y] = [a.name.toLowerCase(), b.name.toLowerCase()];
      return x < y ? -1 : x > y ? 1 : 0;
    });
  }
}
