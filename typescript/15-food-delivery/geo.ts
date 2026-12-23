/** Distances on the city grid. Points are [x, y] in km; couriers ride along the streets. */

export type Point = readonly [x: number, y: number];

const SPEED_KMH = 15;

function distanceKm(a: Point, b: Point): number {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

export function travelMinutes(a: Point, b: Point): number {
  return Math.ceil((distanceKm(a, b) / SPEED_KMH) * 60);
}
