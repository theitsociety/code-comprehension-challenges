/** Latency statistics per endpoint. */

import type { Request } from './parser.ts';
import { routeOf } from './routes.ts';

export interface RouteStats {
  count: number;
  p50: number;
  p95: number;
  errorRate: number;
}

/** Nearest-rank percentile. values must be non-empty. */
export function percentile(values: number[], p: number): number {
  const ordered = [...values].sort((a, b) => a - b);
  const rank = Math.max(1, Math.ceil((p / 100) * ordered.length));
  return ordered[rank - 1];
}

/** Statistics per route, sorted by route. */
export function summarize(requests: Request[]): Map<string, RouteStats> {
  const byRoute = new Map<string, Request[]>();
  for (const r of requests) {
    const route = routeOf(r.method, r.path);
    byRoute.set(route, [...(byRoute.get(route) ?? []), r]);
  }

  const report = new Map<string, RouteStats>();
  for (const route of [...byRoute.keys()].sort()) {
    const reqs = byRoute.get(route) ?? [];
    const latencies = reqs.map((r) => r.latencyMs);
    const errors = reqs.filter((r) => r.status >= 500).length;
    report.set(route, {
      count: reqs.length,
      p50: percentile(latencies, 50),
      p95: percentile(latencies, 95),
      errorRate: errors / reqs.length,
    });
  }
  return report;
}
