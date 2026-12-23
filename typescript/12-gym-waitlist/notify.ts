/** Member notifications. Collected in memory here; the real app sends push messages. */

export const SENT: string[] = [];

export function send(name: string, message: string): void {
  SENT.push(`to ${name}: ${message}`);
}
