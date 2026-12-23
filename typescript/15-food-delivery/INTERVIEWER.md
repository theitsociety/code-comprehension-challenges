# 15 · Food delivery — TypeScript · Hard

**Pitch:** A food delivery dispatcher: orders go to the nearest free courier, ETAs wait for the kitchen, and freed couriers take waiting orders.

## Question plan

1. **Entry point and flow.** "`main` has a small event loop. Walk me through it: what kinds of events are there, and where do new events come from?"
2. **Data model.** "How does the dispatcher know whether a courier is free, and how does it find the courier of an order when it's delivered?"
   - Follow-up: "What is `onTheWay` for, according to the code?"
3. **Trace.** "Order #1: Lena orders from Pizza Roma at 18:00. Why is it Ana, and how do we get pickup 18:15 and ETA 18:27?"
4. **Waiting orders.** "Order #4 waits. When does it get a courier, and why Cem?"
5. **Bug.** "Look at what happens around 18:27–18:33, and at the 'End of the rush' board. Does it make sense?"
6. **Fix.** "What would you change? Paste the lines."
7. **Tests.** "`dispatch.test.ts` passes, including a test that delivery frees the courier. Why didn't it catch this, and what test would you add?"

## Answer key

1. Events are objects `{ time, kind, order }` in an array. The loop takes the first one with `shift()`, and sorts the array by time after handling each event (order id breaks ties), so they come out in time order. It starts with one `'placed'` event per order. `'placed'` → `dispatcher.place(order, now)`; `'delivered'` → `dispatcher.delivered(order, now)`. Both return the orders that just got a courier, and for each `main` pushes a `'delivered'` event at its `eta`. So deliveries are scheduled by assignments. Times are minutes since midnight.
2. A `Courier` is free when `currentOrder === null` (`models.ts`). `Dispatcher.assignWaiting` writes `pickupAt`, `eta` and `courier` (the name) onto the order with `Object.assign`, sets `courier.currentOrder = order.id`, and stores the courier in the `onTheWay` Map under `order.customer`. `delivered` finds the courier with `this.onTheWay.get(order.customer)`, deletes that entry, sets `currentOrder = null`, moves the courier to the delivery address, then tries to assign waiting orders. Follow-up: the comment says it's for the customer's live map (`courierFor(customer)`), so it's keyed by **customer**.
3. `place` pushes onto `waiting` and calls `assignWaiting`. `nearestFree` picks the free courier with the shortest `travelMinutes` to the restaurant (ties by name): Ana at (0,0) is 1 km from Roma (1,0) = 4 min, Ben 4 km, Cem 9 km. `estimate` (`eta.ts`): at the restaurant at 18:04, food ready at 18:00 + 15 = 18:15, so pickup = the later one = 18:15; Roma (1,0) → (3,1) is 3 km = 12 min, so ETA 18:27. `travelMinutes` (`geo.ts`) is street (Manhattan) distance at 15 km/h, rounded up.
4. At 18:10 all three couriers are busy (Ana #1, Cem #2, Ben #3), so #4 stays in `waiting`. At 18:24 Cem delivers #2, `delivered` frees him at Max's address (6,6), and `assignWaiting` gives him #4: 11 km to Roma = 44 min, pickup 19:08, ETA 19:24. Greedy (first courier to free up takes it), not a bug.
5. **Bug:** `Dispatcher.onTheWay` is a Map **keyed by the wrong field**: `order.customer` instead of the order. Lena has two orders at once (#1 with Ana, #3 with Ben), so the second `set` overwrites the first: the entry for "Lena" is Ben. At 18:27 #1 is delivered by Ana, but `delivered` looks up "Lena" and frees **Ben**, who is still carrying #3; Ana is never freed. At 18:30 #5 goes to Ben while his #3 is only delivered at 18:33 (from a position he isn't really at yet), and when #3 is delivered the lookup finds nothing and returns early (the "reported twice" branch silently swallows it). The end board shows "Ana: busy with #1" although #1 was delivered at 18:27: Ana is out of service for the rest of the night. Files involved: `dispatch.ts` (the Map and its lookups), `models.ts` (`free`), `main.ts` (event order makes it show).
6. **Accepted fixes:** key by the order: `new Map<number, Courier>()`, `this.onTheWay.set(order.id, courier)` in `assignWaiting`, `this.onTheWay.get(order.id)` and `this.onTheWay.delete(order.id)` in `delivered` (and adapt `courierFor` to take an order id). Alternative: in `delivered`, find the courier through the order, `this.couriers.find((c) => c.name === order.courier)`, and only delete the customer's map entry if it is that courier (the "reported twice" check then has to compare `courier.currentOrder` with `order.id`). With the fix, #5 goes to Ana and everyone ends free. Not a real fix: removing the `if (!courier)` check (then #3's delivery crashes, and the wrong courier is still freed), or keying by restaurant (two orders from one restaurant would collide the same way).
7. Every test uses one order per customer (or different customers), so the customer key is unique and works. The "delivery frees the courier" test has a single courier. Add: the same customer places two orders with two couriers; delivering the first frees only its courier and the other stays busy with the second order; then the second delivery frees the second courier. Bonus: an invariant check that a courier's `currentOrder` is never an order that's already delivered.

## Hints

- Q3 → H1: "Open `nearestFree` in `dispatch.ts`, then `estimate` in `eta.ts`." H2: "When is the food ready, and when can Ana be at the restaurant? Which one wins?"
- Q5 → H1: "Who delivered #1, and who is free afterwards? Look at who gets #5 at 18:30." H2: "In `delivered`, how is the courier found? What's the key of `onTheWay`, and what happens when one customer has two orders out?"
- Q7 → H1: "How many orders does each customer have in the tests?" H2: "What would happen in the free-the-courier test with two couriers and one customer?"

## Common mistakes

- Blaming the ETA math or `travelMinutes`: the numbers are right for what the dispatcher believes.
- Calling #4's long 44-minute ride the bug: it's a greedy design choice; the order is still handled correctly.
- Blaming the sorting of the events in `main`: they come out in the right order.
- Removing the early `return` in `delivered` and stopping there: #3's delivery then crashes with a `TypeError` because `courier` is `undefined`, and the wrong courier is still freed at 18:27.
