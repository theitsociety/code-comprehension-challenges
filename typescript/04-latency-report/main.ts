/** Reads an access log, prints a latency report per endpoint and the SLO breaches. */

import { readFileSync } from 'node:fs';

import { parseLine } from './parser.ts';
import { breaches, percent } from './slo.ts';
import { type RouteStats, summarize } from './stats.ts';

function row(route: string, s: RouteStats): string {
  const ms = (value: number): string => `${value.toFixed(0).padStart(7)}ms`;
  const errors = percent(s.errorRate).padStart(7);
  return `${route.padEnd(28)} ${String(s.count).padStart(5)} ${ms(s.p50)} ${ms(s.p95)} ${errors}`;
}

function main(): void {
  const lines = readFileSync('sample.log', 'utf8').split('\n');
  const requests = lines.flatMap((line) => parseLine(line) ?? []);

  const report = summarize(requests);
  console.log(`${'endpoint'.padEnd(28)} count      p50      p95  errors`);
  for (const [route, s] of report) {
    console.log(row(route, s));
  }

  console.log('\nSLO breaches:');
  const found = breaches(report);
  for (const line of found.length > 0 ? found : ['none']) {
    console.log(`  ${line}`);
  }
}

main();
