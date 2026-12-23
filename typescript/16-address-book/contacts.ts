/** Contact records and the helpers that decide when two records are the same person. */

export class Contact {
  readonly name: string;
  email: string;
  phone: string;
  readonly tags: Set<string>;

  constructor(name: string, email = '', phone = '', tags: string[] = []) {
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.tags = new Set(tags);
  }

  /** Everything a search can match on, in lower case. */
  searchableText(): string {
    return [this.name, this.email, ...[...this.tags].sort()].join(' ').toLowerCase();
  }

  /** Fills in what this record is missing from a duplicate of it. */
  mergeFrom(other: Contact): void {
    this.email ||= other.email;
    this.phone ||= other.phone;
    for (const tag of other.tags) {
      this.tags.add(tag);
    }
  }
}

/** '+1 (415) 555-0101' and '415.555.0101' both become '4155550101'. */
export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

/** Same email means same person; without an email, the same phone number does. */
export function duplicateKey(contact: Contact): string {
  if (contact.email) {
    return contact.email.trim().toLowerCase();
  }
  return normalizePhone(contact.phone) || contact.name.toLowerCase();
}
