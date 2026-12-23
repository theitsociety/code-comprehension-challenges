/** Flow metrics: how long cards take once someone starts on them (in milliseconds). */

import type { Card } from './cards.ts';

const HOUR_MS = 60 * 60 * 1000;

/** From first entering In progress to entering Done; undefined while the card isn't finished. */
export function cycleTime(card: Card): number | undefined {
  const started = card.entered('In progress');
  const finished = card.entered('Done');
  return started && finished && finished.getTime() - started.getTime();
}

export function averageCycleTime(cards: Card[]): number | undefined {
  const times = cards.map(cycleTime).filter((time): time is number => time !== undefined);
  if (times.length === 0) {
    return undefined;
  }
  return times.reduce((sum, time) => sum + time, 0) / times.length;
}

/** Hours with one decimal; an exact half rounds down. */
export function hours(ms: number | undefined): string {
  if (ms === undefined) {
    return '-';
  }
  const tenths = Math.ceil((ms / HOUR_MS) * 10 - 0.5);
  return `${(tenths / 10).toFixed(1)} h`;
}
