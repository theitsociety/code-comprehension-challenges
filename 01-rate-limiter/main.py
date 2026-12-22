"""Replays a traffic sample through the gateway and prints what happened."""

from gateway import Gateway
from traffic import sample_traffic


def main() -> None:
    gateway = Gateway()
    for now, api_key, path in sample_traffic():
        status = gateway.handle(api_key, path, now)
        print(f"t={now:6.2f}  {api_key:6} {path:9} -> {status}")

    print("\nkey     allowed  rejected")
    for key, allowed, rejected in gateway.stats.summary():
        print(f"{key:7} {allowed:7}  {rejected:8}")


if __name__ == "__main__":
    main()
