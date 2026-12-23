/** Suppliers and their delivery terms. */

export interface Supplier {
  readonly name: string;
  readonly leadTime: number; // weeks from placing an order to delivery
  readonly minOrder: number; // units per order, at least
  readonly packSize: number; // we can only order whole packs
}

export const SUPPLIERS: Readonly<Record<string, Supplier>> = {
  shentech: { name: 'ShenTech', leadTime: 3, minOrder: 100, packSize: 50 },
  printco: { name: 'PrintCo', leadTime: 1, minOrder: 24, packSize: 12 },
  boxland: { name: 'Boxland', leadTime: 2, minOrder: 200, packSize: 100 },
};
