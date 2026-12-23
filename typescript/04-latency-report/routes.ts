/** Groups concrete paths into route templates, so /api/orders/17 and /api/orders/18 count as one endpoint. */

const ID = /\/\d+(?=\/|$)/g;

export function routeOf(method: string, path: string): string {
  return `${method} ${path.replace(ID, '/:id')}`;
}
