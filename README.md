# Dukaan Khata

A simple udhaar (credit) ledger for small shop owners in India. It works on a phone first and also looks good on a laptop.

Its look comes from the **bahi-khata**, the ruled cash ledger booklet every shop keeps: ruled ledger lines, a cloth-bound spine, ink on warm paper and a rubber stamp, with one deep green ink accent.

A shop owner can keep a khata for every customer, add udhaar and payments, see the baaki of each customer, send a WhatsApp reminder in one tap, check reports, and print a statement.

![Landing page with the live sample khata](docs/screenshots/landing.png)

## Screenshots

| Opening sequence | Ruled khata page |
| --- | --- |
| ![Opening](docs/screenshots/opening.png) | ![Ruled ledger](docs/screenshots/landing-ledger.png) |

| Page-turn reminder section | Pinned steps |
| --- | --- |
| ![Reminders](docs/screenshots/landing-remind.png) | ![Steps](docs/screenshots/landing-pinned.png) |

| Ink band | Empty state |
| --- | --- |
| ![Ink band](docs/screenshots/landing-inkband.png) | ![Empty state](docs/screenshots/empty-customers.png) |

| Dashboard | Customers |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Customers](docs/screenshots/customers.png) |

| Customer ledger | Add entry drawer |
| --- | --- |
| ![Customer ledger](docs/screenshots/customer-ledger.png) | ![Drawer](docs/screenshots/drawer-desktop.png) |

| Reports | Printable statement |
| --- | --- |
| ![Reports](docs/screenshots/reports.png) | ![Statement](docs/screenshots/statement.png) |

| Sign in | Settings |
| --- | --- |
| ![Sign in](docs/screenshots/login.png) | ![Settings](docs/screenshots/settings.png) |

### On a phone

| Landing hero | Ruled khata page |
| --- | --- |
| ![Landing mobile](docs/screenshots/landing-mobile-hero.png) | ![Ruled ledger mobile](docs/screenshots/landing-mobile-ledger.png) |

| Pinned step | Dashboard |
| --- | --- |
| ![Pinned step mobile](docs/screenshots/landing-mobile-pinned.png) | ![Dashboard mobile](docs/screenshots/dashboard-mobile.png) |

| Customers | Add entry sheet |
| --- | --- |
| ![Customers mobile](docs/screenshots/customers-mobile.png) | ![Sheet mobile](docs/screenshots/drawer-mobile.png) |

| Customer | Statement |
| --- | --- |
| ![Customer mobile](docs/screenshots/customer-mobile.png) | ![Statement mobile](docs/screenshots/statement-mobile.png) |

[Open the full mobile landing page](docs/screenshots/landing-mobile.png)

## Features

- Sign up with shop name, owner name, phone, email and password. Passwords are hashed. Each account sees only its own data.
- Customers: add, edit, delete, search by name or phone.
- Ledger for each customer: add udhaar or payment with amount, note and date. The ledger shows a running baaki, newest first. The total baaki is always calculated from the entries.
- Dashboard: total baaki, collected today, collected this month, customers with baaki sorted by largest, overdue customers and recent activity.
- WhatsApp reminder: one tap opens WhatsApp with a ready message that has the shop name, customer name and amount due. The message template can be changed in Settings.
- Reminder date per customer and an overdue list for customers who passed their reminder date.
- Reports: monthly given and received for the last 6 months with a bar chart, top customers by baaki, CSV export for customers and ledger.
- Printable customer statement with a clean print layout and a "Baaki" or "Paid" rubber stamp.
- Settings: shop name, owner phone and the WhatsApp reminder message. The shop name and its initials in the brand mark carry through the sidebar and dashboard.
- Installable on a phone with the web app manifest.
- Works well on small screens. No paid services and no external APIs.

## Design and motion

Everything is hand built with CSS, SVG and a little React state. No animation or chart library.

- **Brand mark**: a cloth-bound ledger booklet with a "DK" monogram and a ruled line running through it. Its strokes draw in with `stroke-dashoffset`. Each shop gets its own initials in the mark in the sidebar, mobile header and dashboard. The same mark redraws in a loop as the loading state.
- **Opening sequence**: on the first visit in a session, the landing page shows a 1.5 second khata opening: the mark draws on ruled paper, then the cover slides open and the hero rises in. Any click or key skips it. It never plays with reduced motion.
- **Live hero sample**: the sample khata on the landing page has small `+ Udhaar` and `+ Payment` buttons. The baaki ticker rolls to the new number, the ruled bar strip changes and the new row slides in. Nothing is saved.
- **Ruled khata page**: rows draw in with an ink rule as they scroll into view, and each running balance counts up from the row above.
- **Page turn**: the reminder section sits on a leaf bound at the cloth spine and turns flat like the next khata page when it scrolls into view.
- **Pinned steps**: three sticky cards (write udhaar, send reminder, tick when money comes) stack over each other, each with its own line illustration that draws in.
- **Ink band**: a full-width deep green band where the collected-this-month number counts up and a hand-drawn underline inks itself.
- **Count-ups**: dashboard cards, customer totals, report totals, the statement total and the landing numbers count up once in view. When a value changes after adding or deleting an entry, the number ticks from the old value to the new one with a soft roll, and the new ledger row slides in. Printing always shows the final number.
- **Charts**: the six-month bars grow one by one when the chart scrolls into view, with a hover tooltip. "Baaki over time" is an SVG ink line that draws in from left to right with a dot on the latest month and hover values.
- **Identity in the app**: the shop name sits in the serif display face with an ink reveal in the sidebar, mobile header and dashboard. The dashboard header has a thin ruled-paper texture. The active nav tab gets a sliding pill with an ink underline, and list rows show a ruled ink line on hover.
- **Statement stamp**: an SVG rubber stamp rotates in and presses onto the statement on load: "Paid" when the baaki is zero, "Baaki" otherwise. In print it turns clean black on white.
- **Empty states**: line-drawn illustrations (a khata booklet, a blank page, a search page, a tick) draw in with one short line and one action.
- **Route transitions**: a fast page wipe from the spine under 300 ms, with the nav indicator sliding.
- **Paper grain**: a soft static grain on the paper background.
- Every animation turns off with `prefers-reduced-motion` and the final state is shown instead. Motion sticks to transform, opacity and SVG stroke drawing.

## Tech

- Next.js (App Router) with React and TypeScript
- Tailwind CSS
- SQLite with Prisma
- Email and password login with hashed passwords and an http-only session cookie
- No chart library, no animation library, no auth library, no paid services

## Run on your laptop

You need Node.js 20 or newer.

```bash
git clone https://github.com/SALIKAMIR/dukaan-khata.git
cd dukaan-khata
npm install
npm run setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`npm run setup` creates the SQLite database and fills it with the sample shop, so the app looks full on first open.

To run the production build:

```bash
npm run build
npm start
```

## Sample login

| Field | Value |
| --- | --- |
| Email | `shop@dukankhata.app` |
| Password | `khata1234` |

The sample shop is called "Sample Shop" and has 12 customers and about 94 entries across the last few months, plus a few overdue reminders. You can also create a fresh account from the sign-up page.

To rebuild the sample data at any time:

```bash
npm run db:seed
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app in development |
| `npm run build` | Build for production |
| `npm start` | Start the production server |
| `npm run setup` | Create the database and load the sample shop |
| `npm run db:seed` | Reload the sample shop data |
| `npm run db:push` | Apply the database schema |

## Notes

- The database file is `prisma/dev.db`. It is not tracked in git. Run `npm run setup` once after cloning.
- The app uses one SQLite file, so it runs on any laptop with no database server.
- Fonts (Fraunces for display and Inter for body) are loaded with `next/font` at build time, so the first build needs internet access once.
- On a phone, open the site in the browser menu and choose "Add to home screen" to install it.
- Amounts are stored as whole rupees. The baaki is always the sum of udhaar minus the sum of payments, so it stays correct even after you edit or delete entries.
- Column names in the CSV files use simple English labels and open directly in Excel or Google Sheets.

## Project structure

```
app/
  (auth)/            Sign in and sign up pages
  (app)/             Dashboard, customers, reports, settings (signed in only)
  (print)/statement/ Printable customer statement
  api/export/        CSV export endpoints
  manifest.ts        Web app manifest
components/
  BrandMark.tsx      Animated khata booklet mark
  EmptyState.tsx     Line-drawn empty states
  StatementStamp.tsx Rubber stamp for the statement
  landing/           Opening cover, live hero khata, ruled ledger, page turn, pinned steps, ink band
  motion/            Reveal and CountUp
  charts/            BarChart and BalanceStrip
lib/
  actions/           Server actions for auth, customers, entries and settings
  auth.ts            Sessions and the signed-in shop
  data.ts            Queries for balances, ledger, dashboard and reports
  format.ts          Money, date and phone helpers
  whatsapp.ts        Reminder message builder
prisma/
  schema.prisma      Database schema
  seed.ts            Sample shop data
```
