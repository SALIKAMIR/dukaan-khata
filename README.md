# Dukaan Khata

A simple udhaar (credit) ledger for small shop owners in India. It works on a phone first and also looks good on a laptop.

A shop owner can keep a khata for every customer, add udhaar and payments, see the baaki of each customer, send a WhatsApp reminder in one tap, check reports, and print a statement.

![Landing page](docs/screenshots/landing.png)

## Screenshots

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

| Landing | Dashboard |
| --- | --- |
| ![Landing mobile](docs/screenshots/landing-mobile-hero.png) | ![Dashboard mobile](docs/screenshots/dashboard-mobile.png) |

| Customers | Add entry sheet |
| --- | --- |
| ![Customers mobile](docs/screenshots/customers-mobile.png) | ![Sheet mobile](docs/screenshots/drawer-mobile.png) |

| Customer | Full landing page |
| --- | --- |
| ![Customer mobile](docs/screenshots/customer-mobile.png) | [Open the full mobile landing page](docs/screenshots/landing-mobile.png) |

## Features

- Sign up with shop name, owner name, phone, email and password. Passwords are hashed. Each account sees only its own data.
- Customers: add, edit, delete, search by name or phone.
- Ledger for each customer: add udhaar or payment with amount, note and date. The ledger shows a running baaki, newest first. The total baaki is always calculated from the entries.
- Dashboard: total baaki, collected today, collected this month, customers with baaki sorted by largest, overdue customers and recent activity.
- WhatsApp reminder: one tap opens WhatsApp with a ready message that has the shop name, customer name and amount due. The message template can be changed in Settings.
- Reminder date per customer and an overdue list for customers who passed their reminder date.
- Reports: monthly given and received for the last 6 months with a simple bar chart, top 5 customers by baaki, CSV export for customers and ledger.
- Printable customer statement with a clean print layout.
- Settings: shop name, owner phone and the WhatsApp reminder message.
- Installable on a phone with the web app manifest.
- Works well on small screens. No paid services and no external APIs.
- Calm design: warm off-white paper, white cards with thin borders, one deep green accent, serif headings and tabular numbers.
- Motion: quiet entrance and scroll reveals on the landing page, a side drawer on desktop and a bottom sheet on phone, bars that grow in with hover values, numbers that count up once, and a short "Saved" tick after a form submits. Everything turns off when the device asks for reduced motion.

## Tech

- Next.js (App Router) with React and TypeScript
- Tailwind CSS
- SQLite with Prisma
- Email and password login with hashed passwords and an http-only session cookie
- No chart library, no auth library, no paid services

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
- Fonts are loaded with `next/font` at build time, so the first build needs internet access once.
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
components/          Forms, dialogs, navigation and small UI parts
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
