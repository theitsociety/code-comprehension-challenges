"""One night of restock planning."""

from inventory import load_items
from planning import reorder_point
from purchasing import PurchaseOrder, PurchaseOrderBook
from suppliers import SUPPLIERS


def main() -> None:
    items = load_items()
    book = PurchaseOrderBook([PurchaseOrder("PO-0001", "shentech", "power-bank", 100)])

    print(f"{'sku':13} {'on hand':>7} {'on order':>8} {'per day':>7} {'lasts':>9} {'lead time':>9} {'reorder at':>10}")
    for item in items:
        supplier = SUPPLIERS[item.supplier]
        print(
            f"{item.sku:13} {item.on_hand:7} {book.on_order(item.sku):8} {item.daily_demand:7g}"
            f" {item.days_of_cover():6.1f} d {supplier.lead_time:6} wk {reorder_point(item, supplier):10}"
        )

    print("\nnew purchase orders:")
    raised = book.nightly_run(items)
    for po in raised:
        print(f"  {po.number}  {SUPPLIERS[po.supplier].name:9} {po.sku:13} {po.quantity:5}")
    if not raised:
        print("  none")
    print(f"\nopen purchase orders: {len(book.open_orders)}")


if __name__ == "__main__":
    main()
