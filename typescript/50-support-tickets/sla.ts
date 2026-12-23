/** First-response targets per priority, in business hours. */

import { addBusinessHours } from './business-hours.ts';

export type Priority = 'urgent' | 'high' | 'normal' | 'low';

const RESPONSE_HOURS: Record<Priority, number> = { urgent: 2, high: 4, normal: 8, low: 16 };
export const ESCALATES_TO: Record<Priority, Priority> = {
  low: 'normal',
  normal: 'high',
  high: 'urgent',
  urgent: 'urgent',
};

export function responseDue(priority: Priority, openedAt: Date): Date {
  return addBusinessHours(openedAt, RESPONSE_HOURS[priority]);
}

/** True if nobody answered before the deadline. */
export function isBreached(dueAt: Date, answeredAt: Date | null, now: Date): boolean {
  if (answeredAt !== null) {
    return answeredAt > dueAt;
  }
  return now > dueAt;
}
