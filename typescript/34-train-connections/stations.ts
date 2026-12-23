/** Stations of the network and how long you need to change trains at each one. */

interface Station {
  readonly name: string;
  readonly minChange: number; // minutes needed to get from one platform to another
}

const STATIONS = new Map<string, Station>([
  ['HC', { name: 'Harbor City', minChange: 5 }],
  ['MB', { name: 'Millbrook', minChange: 5 }],
  ['RT', { name: 'Riverton', minChange: 6 }],
  ['LS', { name: 'Lakeside', minChange: 3 }],
  ['SU', { name: 'Summit', minChange: 4 }],
]);

function station(code: string): Station {
  const found = STATIONS.get(code);
  if (!found) {
    throw new Error(`unknown station: ${code}`);
  }
  return found;
}

export function stationName(code: string): string {
  return station(code).name;
}

export function minChange(code: string): number {
  return station(code).minChange;
}
