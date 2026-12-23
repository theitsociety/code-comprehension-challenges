/** Songs and running times. */

export interface Song {
  readonly title: string;
  readonly artist: string;
  readonly seconds: number;
}

/** '3:45' -> 225 seconds. */
export function parseDuration(text: string): number {
  if (!/^\d+:[0-5]\d$/.test(text)) {
    throw new Error(`bad duration: '${text}'`);
  }
  const [minutes, seconds] = text.split(':').map(Number);
  return minutes * 60 + seconds;
}

/** 225 -> '3:45', 3725 -> '1:02:05'. */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`;
  }
  return `${minutes}:${seconds}`;
}
