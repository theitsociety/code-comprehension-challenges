/** A fixed, replayable traffic sample. */

export interface TrafficEvent {
  at: number; // timestamp in seconds
  apiKey: string;
  path: string;
}

export function sampleTraffic(): TrafficEvent[] {
  const events: TrafficEvent[] = [];
  // bob fires 7 requests at once.
  for (let i = 0; i < 7; i++) {
    events.push({ at: 0, apiKey: 'bob', path: '/search' });
  }
  // acme (pro) sends a steady 4 requests per second for 3 seconds.
  for (let i = 0; i < 12; i++) {
    events.push({ at: i / 4, apiKey: 'acme', path: '/orders' });
  }
  // alice sends one request, goes quiet for a minute, then bursts 20.
  events.push({ at: 1, apiKey: 'alice', path: '/search' });
  for (let i = 0; i < 20; i++) {
    events.push({ at: 61, apiKey: 'alice', path: '/export' });
  }
  return events.sort((a, b) => a.at - b.at);
}
