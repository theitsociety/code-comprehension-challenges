"""Thursday evening at a charity auction."""

from house import AuctionHouse


def main() -> None:
    house = AuctionHouse()
    house.open_lot("L1", "Road bicycle", start_price=50, reserve=120)
    house.open_lot("L2", "Brass lamp", start_price=20, reserve=30)
    house.open_lot("L3", "Signed poster", start_price=10, reserve=200)

    bids = [
        ("L1", "anna", 50),
        ("L1", "ben", 60),
        ("L1", "anna", 62),
        ("L1", "anna", 130),
        ("L2", "cara", 25),
        ("L2", "dev", 35),
        ("L3", "ben", 15),
    ]
    for lot, bidder, amount in bids:
        house.bid(lot, bidder, amount)
    for line in house.log:
        print(line)

    print("\nresults:")
    for result in house.close_all():
        if result.reserve_met:
            print(f"  {result.lot} {result.title:14} sold to {result.winner} for ${result.price}")
        else:
            print(f"  {result.lot} {result.title:14} not sold (reserve not met)")


if __name__ == "__main__":
    main()
