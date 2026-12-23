/** Service-level objectives: an endpoint breaches its SLO if p95 latency or error rate is over the limit. */

import type { RouteStats } from './stats.ts';

const P95_LIMIT_MS = 1000;
const ERROR_RATE_LIMIT = 0.05;

export function percent(rate: number): string {
  return `${(rate * 100).toFixed(0)}%`;
}

export function breaches(report: Map<string, RouteStats>): string[] {
  const out: string[] = [];
  for (const [route, { p95, errorRate }] of report) {
    if (p95 > P95_LIMIT_MS) {
      out.push(`${route}: p95 ${p95.toFixed(0)}ms > ${P95_LIMIT_MS}ms`);
    }
    if (errorRate > ERROR_RATE_LIMIT) {
      out.push(`${route}: error rate ${percent(errorRate)} > ${percent(ERROR_RATE_LIMIT)}`);
    }
  }
  return out;
}
