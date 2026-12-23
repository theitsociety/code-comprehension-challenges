/** Items in the warehouse. */

export interface Item {
  sku: string;
  onHand: number;
  dailyDemand: number; // average units sold per day, last 4 weeks
  safetyStock: number; // buffer for demand spikes and late deliveries
  supplier: string; // key in SUPPLIERS
}

/** How many days the stock on hand lasts at the current demand. */
export function daysOfCover(item: Item): number {
  return item.dailyDemand > 0 ? item.onHand / item.dailyDemand : Infinity;
}

export function loadItems(): Item[] {
  return [
    { sku: 'usb-c-cable', onHand: 140, dailyDemand: 12, safetyStock: 30, supplier: 'shentech' },
    { sku: 'label-roll', onHand: 40, dailyDemand: 5, safetyStock: 10, supplier: 'printco' },
    { sku: 'packing-tape', onHand: 8, dailyDemand: 4, safetyStock: 10, supplier: 'printco' },
    { sku: 'box-medium', onHand: 900, dailyDemand: 30, safetyStock: 100, supplier: 'boxland' },
    { sku: 'power-bank', onHand: 60, dailyDemand: 6, safetyStock: 20, supplier: 'shentech' },
  ];
}
