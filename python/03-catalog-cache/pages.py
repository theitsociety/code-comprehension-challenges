"""Builds what the storefront shows. Marketing pins a featured product to the top of some category pages."""

from catalog import CatalogService

FEATURED = {"peripherals": "MN-1"}  # category -> sku to pin on top


def category_page(catalog: CatalogService, category: str) -> list[str]:
    products = catalog.list_category(category)
    featured_sku = FEATURED.get(category)
    if featured_sku:
        products.insert(0, catalog.product(featured_sku))
    return [f"{p.name} (${p.price:.0f})" for p in products]


def cheapest(catalog: CatalogService, category: str) -> str:
    products = catalog.list_category(category)
    return min(products, key=lambda p: p.price).name
