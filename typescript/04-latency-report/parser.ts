/** Turns raw access-log lines into Request records. Lines that aren't requests are skipped. */

// Older services (legacy-billing) log latency in seconds ("1.8s"); everything else logs milliseconds ("120ms").
const LINE = new RegExp(
  '^(?<ts>\\S+) svc=(?<svc>\\S+) method=(?<method>[A-Z]+) path=(?<path>\\S+) ' +
    'status=(?<status>\\d{3}) latency=(?<latency>[\\d.]+)(?<unit>ms|s)$',
);

export interface Request {
  readonly ts: string;
  readonly service: string;
  readonly method: string;
  readonly path: string;
  readonly status: number;
  readonly latencyMs: number;
}

export function parseLine(line: string): Request | undefined {
  const fields = LINE.exec(line.trim())?.groups;
  if (!fields) {
    return undefined;
  }
  return {
    ts: fields.ts,
    service: fields.svc,
    method: fields.method,
    path: fields.path,
    status: Number(fields.status),
    latencyMs: Number(fields.latency),
  };
}
