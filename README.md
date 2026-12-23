# Code comprehension challenges

Small codebases, in Python and TypeScript, for practising the **code comprehension** part of AI-enabled coding interviews, used by the
IT Society practice interviewer at itsociety.org/practice.

Every challenge comes in both languages, with the same bug: [`python/`](python) and [`typescript/`](typescript) have the same folders.

| Folder | Topic | Level |
|---|---|---|
| `01-rate-limiter` | Token-bucket API rate limiter | Easy |
| `02-order-inventory` | Orders, stock reservations, cancellations | Easy |
| `03-catalog-cache` | LRU + TTL cache in front of a product DB | Medium |
| `04-latency-report` | Access-log parsing, p50/p95, SLOs | Medium |
| `05-job-scheduler` | Job queue with priorities and retries | Hard |
| `06-todo-list` | To-do list | Easy |
| `07-shopping-cart` | Shopping cart | Easy |
| `08-library-loans` | Library loans | Easy |
| `09-cinema-seats` | Cinema seats | Easy |
| `10-hotel-booking` | Hotel booking | Medium |
| `11-bill-splitting` | Bill splitting | Medium |
| `12-gym-waitlist` | Gym class waitlist | Medium |
| `13-parking-garage` | Parking garage | Medium |
| `14-flight-checkin` | Flight check-in | Hard |
| `15-food-delivery` | Food delivery | Hard |
| `16-address-book` | Address book | Easy |
| `17-expense-tracker` | Expense tracker | Easy |
| `18-habit-tracker` | Habit tracker | Easy |
| `19-event-rsvp` | Event RSVP | Easy |
| `20-doctor-appointments` | Doctor appointments | Medium |
| `21-car-rental` | Car rental | Medium |
| `22-loyalty-points` | Loyalty points | Medium |
| `23-course-enrollment` | Course enrollment | Medium |
| `24-concert-tickets` | Concert tickets | Hard |
| `25-bank-transfers` | Bank transfers | Hard |
| `26-vending-machine` | Vending machine | Easy |
| `27-signup-validation` | Sign-up form | Easy |
| `28-gradebook` | Gradebook | Easy |
| `29-recipe-scaling` | Recipe scaling | Easy |
| `30-subscription-billing` | Subscription billing | Medium |
| `31-ride-fares` | Ride fares | Medium |
| `32-payroll` | Payroll | Medium |
| `33-auction` | Online auction | Medium |
| `34-train-connections` | Train connections | Hard |
| `35-meeting-rooms` | Meeting rooms | Hard |
| `36-url-shortener` | URL shortener | Easy |
| `37-poll` | Poll | Easy |
| `38-leaderboard` | Leaderboard | Easy |
| `39-playlist` | Playlist | Easy |
| `40-chat-unread` | Chat unread counts | Medium |
| `41-warehouse-restock` | Warehouse restock | Medium |
| `42-bike-share` | Bike share | Medium |
| `43-online-exam` | Online exam | Medium |
| `44-er-triage` | ER triage | Hard |
| `45-portfolio` | Stock portfolio | Hard |
| `46-newsletter` | Newsletter subscriptions | Easy |
| `47-pizza-orders` | Pizza orders | Easy |
| `48-step-goals` | Step goals | Easy |
| `49-shipping-rates` | Shipping rates | Easy |
| `50-support-tickets` | Support tickets | Medium |
| `51-baggage-fees` | Baggage fees | Medium |
| `52-marketplace-payouts` | Marketplace payouts | Medium |
| `53-kanban-board` | Kanban board | Medium |
| `54-currency-wallet` | Currency wallet | Hard |
| `55-thermostat` | Smart thermostat | Hard |

## How a session works
1. In #ai-engineering on the IT Society Discord, ask Smarty for code comprehension practice. You get a private
   link to itsociety.org/practice.
2. Choose Python or TypeScript. The page opens one of these folders in a browser editor, where you can run the
   program and its tests. You can also clone this repo and run them locally, without dependencies: `python3 main.py`
   and `python3 -m unittest` (Python 3.10+), or `node main.ts` and `node --test` (Node.js 22.18+).
3. Take about 3 minutes to orient yourself, then say you're ready. The interviewer asks questions one at a time:
   structure, entry point, data model, data flow, a bug, and its fix. About 10–15 minutes.
4. You get structured feedback at the end.

Tip: narrate what you notice, use real class and function names, and back every claim with the code. Using an AI
assistant is fine, as in real AI-enabled interviews, but verify what it tells you.

## Spoilers: `INTERVIEWER.md`
Every folder contains a deliberate bug. Its `INTERVIEWER.md` holds the question plan, the answer key, hints and
common mistakes. **Practise first, then read it.** These challenges are for practice only, not for real interviews.

## Changing or adding a challenge
This repo is what the practice page uses: the website reads it at every build (every 6 hours, or on request).
- Change the code or `INTERVIEWER.md` in a pull request. Keep the Python and the TypeScript version in step.
- A new challenge is a folder `python/NN-name/` or `typescript/NN-name/` with the code, a `README.md` for the
  candidate and an `INTERVIEWER.md` in the same format as the others: the title line
  `# NN · Name — Language · Level`, `**Pitch:**`, then the sections `Question plan`, `Answer key`, `Hints` and
  `Common mistakes`. All files stay directly in the folder.
- The page offers a challenge when its row in the Notion database *Practice Challenges* is Active and the row's
  *Repo folder* points to the folder.
