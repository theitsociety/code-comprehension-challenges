/** The weekly click report. */

import { isExpired, type Link } from './links.ts';

export function clickReport(links: Link[], now: string): string[] {
  const rows = [...links].sort((a, b) => b.clicks - a.clicks || (a.code < b.code ? -1 : 1));
  const lines = [`${'code'.padEnd(12)} clicks  ${'status'.padEnd(8)} target`];
  for (const link of rows) {
    const status = isExpired(link, now) ? 'expired' : 'active';
    const clicks = String(link.clicks).padStart(6);
    lines.push(`go/${link.code.padEnd(9)} ${clicks}  ${status.padEnd(8)} ${link.target}`);
  }
  const total = rows.reduce((sum, link) => sum + link.clicks, 0);
  lines.push(`${rows.length} links, ${total} clicks`);
  return lines;
}
