/** The subscriber list: sign up, confirm from the email link, unsubscribe. */

export interface Subscriber {
  readonly email: string;
  readonly name: string;
  readonly sections: Set<string>;
  readonly signedUp: string; // ISO date, e.g. "2026-03-02"
  confirmed: boolean;
  unsubscribed: boolean;
}

export class SubscriberList {
  private byEmail = new Map<string, Subscriber>();

  subscribe(email: string, name: string, sections: string[], on: string): Subscriber {
    const key = email.trim().toLowerCase();
    const existing = this.byEmail.get(key);
    if (existing) {
      // Signing up again re-activates the address and adds the new sections.
      existing.unsubscribed = false;
      sections.forEach((section) => existing.sections.add(section));
      return existing;
    }
    const subscriber: Subscriber = {
      email: key,
      name,
      sections: new Set(sections),
      signedUp: on,
      confirmed: false,
      unsubscribed: false,
    };
    this.byEmail.set(key, subscriber);
    return subscriber;
  }

  confirm(email: string): void {
    const subscriber = this.byEmail.get(email.trim().toLowerCase());
    if (!subscriber) {
      throw new Error(`${email} never signed up`);
    }
    subscriber.confirmed = true;
  }

  /** Returns false when the address isn't on the list (an old or forwarded link). */
  unsubscribe(email: string): boolean {
    const subscriber = this.byEmail.get(email.trim());
    if (!subscriber) {
      return false;
    }
    subscriber.unsubscribed = true;
    return true;
  }

  all(): Subscriber[] {
    return [...this.byEmail.values()];
  }
}
