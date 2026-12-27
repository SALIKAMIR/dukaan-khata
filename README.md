# Dukaan Khata

A simple shop manager for small shop owners in India: **stock, sales and khata in one place**. It works on a phone first and also looks good on a laptop.

Its look comes from the **bahi-khata**, the ruled cash ledger booklet every shop keeps: ruled ledger lines, a cloth-bound spine, ink on warm paper and a rubber stamp, with one deep green ink accent.

A shop owner can keep products and stock, make a sale in a few taps (cash, UPI or udhaar), print or send the bill on WhatsApp, keep a khata for every customer, add udhaar and payments, see the baaki of each customer, send a WhatsApp reminder in one tap, check reports, and print a statement.

An udhaar sale is written to the customer's khata as one linked udhaar entry. When the customer pays later, it is a normal khata payment. Because of that link, a bill with a payment recorded after it can not be deleted or returned by mistake.

![Landing page with the live sample khata](docs/screenshots/landing.png)

## Screenshots

| Dashboard | Products and stock |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Products](docs/screenshots/products.png) |

| New sale | Sales list |
| --- | --- |
| ![New sale](docs/screenshots/new-sale.png) | ![Sales](docs/screenshots/sales.png) |

| Bill detail | Printable bill |
| --- | --- |
| ![Bill detail](docs/screenshots/sale-detail.png) | ![Bill](docs/screenshots/bill.png) |

| Customers | Customer khata and purchases |
| --- | --- |
| ![Customers](docs/screenshots/customers.png) | ![Customer ledger](docs/screenshots/customer-ledger.png) |

| Reports | Printable statement |
| --- | --- |
| ![Reports](docs/screenshots/reports.png) | ![Statement](docs/screenshots/statement.png) |

| Product drawer | Sign in | Settings |
| --- | --- | --- |
| ![Drawer](docs/screenshots/drawer-desktop.png) | ![Sign in](docs/screenshots/login.png) | ![Settings](docs/screenshots/settings.png) |

### On a phone

| Dashboard | Sales | Products |
| --- | --- | --- |
| ![Dashboard mobile](docs/screenshots/dashboard-mobile.png) | ![Sales mobile](docs/screenshots/sales-mobile.png) | ![Products mobile](docs/screenshots/products-mobile.png) |

| New sale | Reports | Header menu |
| --- | --- | --- |
| ![New sale mobile](docs/screenshots/new-sale-mobile.png) | ![Reports mobile](docs/screenshots/reports-mobile.png) | ![Menu mobile](docs/screenshots/menu-mobile.png) |

| Customer | Product sheet | Customers | Statement |
| --- | --- | --- | --- |
| ![Customer mobile](docs/screenshots/customer-mobile.png) | ![Sheet mobile](docs/screenshots/drawer-mobile.png) | ![Customers mobile](docs/screenshots/customers-mobile.png) | ![Statement mobile](docs/screenshots/statement-mobile.png) |

### Landing page

| Opening sequence | Ruled khata page |
| --- | --- |
| ![Opening](docs/screenshots/opening.png) | ![Ruled ledger](docs/screenshots/landing-ledger.png) |

| Page-turn reminder section | Pinned steps | Ink band |
| --- | --- | --- |
| ![Reminders](docs/screenshots/landing-remind.png) | ![Steps](docs/screenshots/landing-pinned.png) | ![Ink band](docs/screenshots/landing-inkband.png) |

| Landing hero (phone) | Pinned step (phone) | Landing page (phone) |
| --- | --- | --- |
| ![Landing mobile](docs/screenshots/landing-mobile-hero.png) | ![Pinned step mobile](docs/screenshots/landing-mobile-pinned.png) | ![Landing mobile full](docs/screenshots/landing-mobile.png) |

## Features

### Products and stock

- Products with name, category, SKU (optional), unit (piece, packet, kg, gram, litre), selling price, cost price, low stock limit and opening stock.
- Stock is stored in thousandths (`stockMilli`), so 1.5 kg is kept as 1500. Piece and packet quantities are whole numbers; kg, gram and litre allow up to 3 decimals.
- Restock from the products list: quantity, date, supplier and note, with an optional new cost price. Every stock change is saved as a stock move with its type: restock, sale, sale return or sale delete.
- Low stock badge on products and a low stock list on the dashboard. Each product can have its own limit, or it uses the shop's default low stock limit from Settings.
- A product can be archived (kept for history, hidden from new sales) or deleted with a confirm. Sale history keeps the product name as it was on the bill.
- Search, category filter and an archived toggle.

### Sales

- New sale: search products, add items to the cart, set quantity, discount, date and an optional note. Payment is cash, UPI or udhaar.
- Stock is checked inside one transaction and taken out with a conditional update, so a bill can never sell more than what is in stock. A bill can have at most 100 items.
- Line total is quantity × rate rounded to the nearest rupee; negative quantities and a discount larger than the bill are rejected.
- Bill numbers run per shop: 0001, 0002, 0003 and so on.
- **Udhaar sale**: a customer is required (pick an existing one or add a new one right in the bill). Exactly one `UDHAAR` khata entry is created and linked to the sale, with the note "Bill 0012" plus the bill note. A payment later is a normal khata `PAYMENT` entry.
- Sales list with search (bill number, customer, item), payment mode filter and a date range.
- Bill detail with the receipt paper, a Paid / Udhaar / Returned stamp, print button, WhatsApp bill button and a link to the customer's khata.
- **Delete bill**: removes the sale and its items, writes a stock delete move, puts stock back, and removes the linked khata entry, all in one transaction. A returned bill can not be deleted.
- **Return bill** (full return): marks the bill `RETURNED`, puts stock back with return moves, removes the linked khata entry and leaves the bill out of sales and profit totals. The bill stays in the list with a Returned tag.
- **Later payment rule**: if a `PAYMENT` entry exists in the customer's khata after the linked udhaar entry (later date, or same date and created later), the bill can not be deleted and can not be returned. The bill page shows the reason and disables the buttons, and the server blocks the action too.

### Bill, print and WhatsApp

- Bill paper shows the shop name, shop address, phone, bill number, date and time, customer (if any), items with quantity and rate, discount, total, payment mode, note and the bill footer line.
- Print page uses black ink on white paper, hides the app bar while printing, and prints the receipt at 80 mm width on an A4 page.
- WhatsApp bill opens a ready message with the shop name, bill number, date, items, discount, total, payment mode and bill footer. It is shown when the customer has a phone number.

### Customer khata

- Customers: add, edit, delete, search by name or phone.
- Ledger for each customer: add udhaar or payment with amount, note and date. The ledger shows a running baaki, newest first. The total baaki is always calculated from the entries.
- Customer page shows total baaki, total udhaar, total payment, total bought, last purchase date, purchase history (bills with mode, date, items and amount) beside the ledger.
- WhatsApp reminder: one tap opens WhatsApp with a ready message that has the shop name, customer name and amount due. The message template can be changed in Settings.
- Reminder date per customer and an overdue list for customers who passed their reminder date.
- Printable customer statement with a clean print layout and a "Baaki" or "Paid" rubber stamp.

### Dashboard and reports

- Dashboard: today's sales with bill count, total baaki, collected today, collected this month, top items (last 30 days), low stock, overdue customers, baaki over time, customers with baaki, recent bills and recent khata activity.
- Reports: presets for this month, last month and last 6 months. Shows sales total (completed bills after discount), profit, bills, udhaar given, top items by quantity sold, top customers, payment mode split (cash, UPI, udhaar) and the last six months of khata given and received with a bar chart.
- **Profit** = bill total − sum of (quantity × cost price at the time of sale). Discount is already inside the bill total. Returned bills are left out of sales and profit.
- CSV export: sales, products with stock, customers and ledger. Files open directly in Excel or Google Sheets.

### App, settings and access

- Sign up with shop name, owner name, phone, email and password. Passwords are hashed. Each account sees only its own data.
- Settings: shop name, owner phone, shop address, bill footer, default low stock limit, and the WhatsApp reminder message. The shop name and its initials in the brand mark carry through the sidebar, dashboard and bills.
- Phone navigation: a bottom bar with Dashboard, Sales, Products, Customers and Reports. Settings and Sign out sit in the header menu.
- Desktop sidebar with all sections plus Settings.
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
- **Identity in the app**: the shop name sits in the serif display face with an ink reveal in the sidebar, mobile header and dashboard. The dashboard header has a thin ruled-paper texture. The active nav tab gets a sliding underline or pill, and list rows show a ruled ink line on hover. Drawers and sheets slide in from the side or bottom.
- **Stamps**: the statement gets an SVG rubber stamp that rotates in and presses onto the paper ("Paid" or "Baaki"). Bills get a lighter Paid, Udhaar or Returned stamp. In print the stamps turn clean black on white.
- **Empty states**: line-drawn illustrations (a khata booklet, a blank page, a search page, a tick, a box, a receipt) draw in with one short line and one action.
- **Route transitions**: a fast page wipe from the spine under 300 ms, with the nav indicator sliding.
- **Paper grain**: a soft static grain on the paper background.
- Every animation turns off with `prefers-reduced-motion` and the final state is shown instead. Motion sticks to transform, opacity and SVG stroke drawing.

## Tech

- Next.js (App Router) with React and TypeScript
- Tailwind CSS
- SQLite with Prisma (versioned migrations)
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

`npm run setup` applies the database migrations and fills the SQLite file with the sample shop, so the app looks full on first open.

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

The sample shop is called "Sample Shop" and has 12 customers and:

- 20 grocery products with stock moves (opening stock, stock lots and sale moves)
- 200 sales over the last six months, bill numbers 0001 to 0200, with cash, UPI and udhaar bills
- 41 udhaar sales, each linked to exactly one khata entry
- 61 khata entries in all (udhaar sales plus customer payments), with a few overdue reminders
- 3 low stock items (Amul Butter 100g, Parle-G, Maggi Noodles)
- shop address, bill footer "Dhanyavaad. Phir aaiye." and default low stock limit 5

You can also create a fresh account from the sign-up page.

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
| `npm run setup` | Apply migrations and load the sample shop |
| `npm run db:seed` | Reload the sample shop data |
| `npm run db:push` | Apply pending database migrations |
| `npm run db:migrate` | Apply pending database migrations |

## Notes

- The database file is `prisma/dev.db`. It is not tracked in git. Run `npm run setup` once after cloning.
- The app uses one SQLite file, so it runs on any laptop with no database server.
- Two migrations build the schema: `20261227000001_init` (khata) and `20261227000002_shop_manager` (products, stock moves, sales, sale items, the sale link on khata entries, and the new shop settings). An older database can be baselined with `prisma migrate resolve --applied 20261227000001_init`.
- Fonts (Fraunces for display and Inter for body) are loaded with `next/font` at build time, so the first build needs internet access once.
- On a phone, open the site in the browser menu and choose "Add to home screen" to install it.
- Money is stored as whole rupees. Stock is stored as thousandths. The baaki is always the sum of udhaar minus the sum of payments, and product stock always equals the sum of its stock moves.
- Column names in the CSV files use simple English labels and open directly in Excel or Google Sheets.

## Project structure

```
app/
  (auth)/                Sign in and sign up pages
  (app)/                 Dashboard, sales, products, customers, reports, settings
  (app)/sales/new        New sale builder
  (app)/sales/[id]       Bill detail
  (print)/statement/     Printable customer statement
  (print)/sales/[id]/bill  Printable bill
  api/export/            CSV export endpoints (sales, products, customers, ledger)
  manifest.ts            Web app manifest
components/
  BrandMark.tsx          Animated khata booklet mark
  EmptyState.tsx         Line-drawn empty states
  StatementStamp.tsx     Rubber stamp for the statement
  Drawer.tsx             Side drawer on desktop, bottom sheet on phone
  ProductsView.tsx       Product list, drawers and filters
  ProductForm.tsx        Add and edit product form
  RestockForm.tsx        Restock form
  ProductActions.tsx     Archive, restore and delete product
  sales/SalesView.tsx    Sales list with filters
  sales/NewSaleView.tsx  Product picker, cart and payment
  sales/BillPaper.tsx    Bill receipt paper
  sales/SaleActions.tsx  Print, WhatsApp, return and delete buttons
  landing/               Opening cover, live hero khata, ruled ledger, page turn, pinned steps, ink band
  motion/                Reveal and CountUp
  charts/                BarChart and BalanceStrip
lib/
  actions/               Server actions for auth, customers, entries, products, sales and settings
  auth.ts                Sessions and the signed-in shop
  data.ts                Queries for balances, ledger, dashboard and khata reports
  products.ts            Product and restock queries
  sales.ts               Sale queries, totals, bill helpers and the later payment check
  reports.ts             Shop report presets and totals
  stock.ts               Units, quantity parsing and low stock helpers
  format.ts              Money, date and phone helpers
  whatsapp.ts            Reminder and bill message builders
prisma/
  schema.prisma          Database schema
  migrations/            Versioned migrations
  seed.ts                Sample shop data
```
