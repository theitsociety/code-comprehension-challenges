import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parseLine } from './parser.ts';
import { routeOf } from './routes.ts';
import { percentile, summarize } from './stats.ts';

describe('latency report', () => {
  test('parses a line in ms', () => {
    const r = parseLine('2026-01-05T10:00:01Z svc=a method=GET path=/x status=200 latency=120ms');
    assert.deepEqual([r?.service, r?.status, r?.latencyMs], ['a', 200, 120]);
  });

  test('skips lines that are not requests', () => {
    assert.equal(parseLine('2026-01-05T10:00:04Z healthcheck ok'), undefined);
  });

  test('route templates', () => {
    assert.equal(routeOf('GET', '/api/orders/17'), 'GET /api/orders/:id');
    assert.equal(routeOf('GET', '/api/orders'), 'GET /api/orders');
  });

  test('nearest-rank percentile', () => {
    assert.equal(percentile([5, 1, 4, 2, 3], 50), 3);
    assert.equal(percentile([5, 1, 4, 2, 3], 95), 5);
  });

  test('the error rate counts 5xx only', () => {
    const lines = [
      't svc=a method=GET path=/x status=500 latency=1ms',
      't svc=a method=GET path=/x status=404 latency=1ms',
    ];
    const report = summarize(lines.flatMap((line) => parseLine(line) ?? []));
    assert.equal(report.get('GET /x')?.errorRate, 0.5);
  });
});
