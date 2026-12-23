/** Who gets a weekly issue, and who is still waiting to confirm. */

import type { Subscriber, SubscriberList } from './subscribers.ts';

const DAY_MS = 24 * 60 * 60 * 1000;
const CONFIRM_WITHIN_DAYS = 7; // unconfirmed sign-ups expire after a week

export interface Issue {
  readonly number: number;
  readonly sendOn: string;
  readonly sections: readonly string[];
}

export function isActive(subscriber: Subscriber): boolean {
  return subscriber.confirmed && !subscriber.unsubscribed;
}

/** Active subscribers who follow at least one section in this issue, sorted by email. */
export function recipients(issue: Issue, subscribers: SubscriberList): Subscriber[] {
  return subscribers
    .all()
    .filter((s) => isActive(s) && issue.sections.some((section) => s.sections.has(section)))
    .sort((a, b) => (a.email < b.email ? -1 : 1));
}

/** Sign-ups that haven't clicked the confirm link yet and haven't expired. */
export function awaitingConfirmation(subscribers: SubscriberList, on: string): Subscriber[] {
  return subscribers.all().filter((s) => {
    const days = (Date.parse(on) - Date.parse(s.signedUp)) / DAY_MS;
    return !s.confirmed && !s.unsubscribed && days <= CONFIRM_WITHIN_DAYS;
  });
}
