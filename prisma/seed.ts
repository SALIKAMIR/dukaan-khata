import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const SAMPLE_EMAIL = "shop@dukankhata.app";
const SAMPLE_PASSWORD = "khata1234";
const TOTAL_SALES = 200;

function dateStr(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function at(date: string, hour: number, minute: number): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d, hour, minute);
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20261227);
const int = (min: number, max: number) => Math.floor(rnd() * (max - min + 1)) + min;
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rnd() * arr.length)];
}
function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Whole days between a YYYY-MM-DD date and today. */
function daysAgoOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const a = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

const customers: {
  name: string;
  phone: string;
  address: string | null;
  note: string | null;
  settle?: boolean;
  reminderInDays?: number | null; // positive = future, negative = past
}[] = [
  { name: "Sunita Devi", phone: "9812345670", address: "House 14, Ram Nagar", note: "Monthly ration", reminderInDays: -6 },
  { name: "Rajesh Kumar", phone: "9823456781", address: "Shop 3, Main Bazaar", note: null, reminderInDays: -12 },
  { name: "Meena Sharma", phone: "9834567892", address: "Ward 6, Gandhi Road", note: "Pays every Sunday", settle: true },
  { name: "Imran Sheikh", phone: "9845678903", address: "Near Masjid, Old Town", note: null },
  { name: "Kavita Patel", phone: "9856789014", address: "Plot 22, Shanti Colony", note: "Buys on credit", reminderInDays: 4 },
  { name: "Deepak Yadav", phone: "9867890125", address: "Behind Bus Stand", note: null, reminderInDays: -9 },
  { name: "Anita Verma", phone: "9878901236", address: "House 41, Nehru Nagar", note: null, settle: true },
  { name: "Suresh Chauhan", phone: "9889012347", address: "Fruit market", note: "Regular customer", reminderInDays: 7 },
  { name: "Pooja Singh", phone: "9890123458", address: "Flat 2B, Green Park", note: null },
  { name: "Mohan Lal", phone: "9801234569", address: "Chai stall, Station Road", note: null },
  { name: "Farida Begum", phone: "9811223344", address: "Lane 3, Kila Road", note: null, reminderInDays: -3 },
  { name: "Vikram Rathore", phone: "9822334455", address: "Sector 5, Nai Basti", note: "Bulk buyer" },
];

const payNotes: (string | null)[] = ["Cash", "UPI", null, null, "Part payment", "Paid in cash"];
const suppliers = ["Sharma Traders", "Gupta Wholesale", "Balaji Distributors", "Local Mandi"];

type ProductDef = {
  name: string;
  category: string;
  unit: "PIECE" | "PACKET" | "KG" | "LITRE";
  price: number;
  cost: number;
  sku: string;
  lowLimit?: number;
  lowEnd?: boolean; // ends the seed as a low stock item
  finalMilli?: number;
};

// 20 products. Three of them (butter, Parle-G, Maggi) end near empty on purpose.
const productDefs: ProductDef[] = [
  { name: "Tata Salt", category: "Grocery", unit: "PACKET", price: 28, cost: 24, sku: "SALT1" },
  { name: "Sugar", category: "Grocery", unit: "KG", price: 45, cost: 40, sku: "SUGAR" },
  { name: "Aashirvaad Atta 5kg", category: "Grocery", unit: "PACKET", price: 280, cost: 255, sku: "ATTA5", lowLimit: 3 },
  { name: "Toor Dal", category: "Grocery", unit: "KG", price: 140, cost: 122, sku: "TOOR" },
  { name: "Basmati Rice", category: "Grocery", unit: "KG", price: 95, cost: 82, sku: "RICE" },
  { name: "Fortune Sunflower Oil 1L", category: "Grocery", unit: "LITRE", price: 145, cost: 132, sku: "OIL1" },
  { name: "Tata Tea Gold 250g", category: "Grocery", unit: "PACKET", price: 150, cost: 135, sku: "TEA250" },
  { name: "Amul Butter 100g", category: "Dairy", unit: "PACKET", price: 58, cost: 53, sku: "BUTTER", lowEnd: true, finalMilli: 2000 },
  { name: "Amul Taaza Milk 500ml", category: "Dairy", unit: "PACKET", price: 27, cost: 25, sku: "MILK500", lowLimit: 8 },
  { name: "Parle-G", category: "Snacks", unit: "PIECE", price: 10, cost: 8, sku: "PARLEG", lowEnd: true, finalMilli: 3000 },
  { name: "Britannia Good Day", category: "Snacks", unit: "PIECE", price: 20, cost: 17, sku: "GOODDAY" },
  { name: "Lays Classic", category: "Snacks", unit: "PIECE", price: 20, cost: 16, sku: "LAYS" },
  { name: "Surf Excel 1kg", category: "Household", unit: "PACKET", price: 125, cost: 110, sku: "SURF1", lowLimit: 3 },
  { name: "Rin Bar", category: "Household", unit: "PIECE", price: 15, cost: 12, sku: "RIN" },
  { name: "Colgate 100g", category: "Personal Care", unit: "PIECE", price: 55, cost: 48, sku: "COLGATE" },
  { name: "Lifebuoy Soap", category: "Personal Care", unit: "PIECE", price: 40, cost: 34, sku: "LIFEBUOY" },
  { name: "Maggi Noodles", category: "Snacks", unit: "PACKET", price: 14, cost: 12, sku: "MAGGI", lowEnd: true, finalMilli: 3000 },
  { name: "Britannia Marie", category: "Snacks", unit: "PACKET", price: 30, cost: 26, sku: "MARIE" },
  { name: "Onion", category: "Vegetables", unit: "KG", price: 35, cost: 28, sku: "ONION" },
  { name: "Potato", category: "Vegetables", unit: "KG", price: 30, cost: 24, sku: "POTATO" },
];

type SaleDraft = {
  date: string;
  createdAt: Date;
  paymentMode: "CASH" | "UPI" | "UDHAAR";
  customerIdx: number | null;
  items: { pIdx: number; qtyMilli: number }[];
  discount: number;
};

const fractionalUnits = new Set(["KG", "LITRE"]);
const fractionalQtys = [500, 1000, 1000, 1500, 2000];

function makeSaleDrafts(): SaleDraft[] {
  const drafts: SaleDraft[] = [];
  const udhaarOrder = shuffle(customers.map((_, i) => i));
  let udhaarCount = 0;

  for (let i = 0; i < TOTAL_SALES; i++) {
    const daysAgo = int(0, 179);
    const date = dateStr(daysAgo);
    const createdAt = at(date, int(9, 20), int(0, 59));

    const nItems = rnd() < 0.45 ? 1 : rnd() < 0.8 ? 2 : 3;
    const picked = shuffle(productDefs.map((_, idx) => idx)).slice(0, nItems);
    const items = picked.map((pIdx) => {
      const p = productDefs[pIdx];
      let qtyMilli: number;
      if (fractionalUnits.has(p.unit)) {
        qtyMilli = pick(fractionalQtys);
      } else {
        const r = rnd();
        qtyMilli = (r < 0.25 ? 2 : r < 0.35 ? 3 : 1) * 1000;
      }
      return { pIdx, qtyMilli };
    });

    const subTotal = items.reduce(
      (sum, it) => sum + Math.round((it.qtyMilli * productDefs[it.pIdx].price) / 1000),
      0,
    );
    const discount =
      rnd() < 0.15 && subTotal >= 150 ? Math.min(20, Math.floor(subTotal * 0.05)) : 0;

    const r = rnd();
    const paymentMode: SaleDraft["paymentMode"] = r < 0.48 ? "CASH" : r < 0.78 ? "UPI" : "UDHAAR";
    let customerIdx: number | null = null;
    if (paymentMode === "UDHAAR") {
      customerIdx = udhaarOrder[udhaarCount % udhaarOrder.length];
      udhaarCount++;
    } else if (rnd() < 0.35) {
      customerIdx = int(0, customers.length - 1);
    }

    drafts.push({ date, createdAt, paymentMode, customerIdx, items, discount });
  }

  drafts.sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt.getTime() - b.createdAt.getTime(),
  );
  return drafts;
}

type RestockDraft = {
  pIdx: number;
  qtyMilli: number;
  date: string;
  createdAt: Date;
  note: string | null;
  supplier: string | null;
};

/** Plan stock per product: opening stock, restocks so stock never goes negative, and a fixed final stock. */
function planStock(sales: SaleDraft[]) {
  const finalMilli: number[] = [];
  const openingMilli: number[] = [];
  const restocks: RestockDraft[] = [];
  const stock: number[] = [];
  const added: number[] = [];
  const totalAdded: number[] = [];

  productDefs.forEach((p, pIdx) => {
    const sold = sales.reduce(
      (sum, s) =>
        sum + s.items.filter((it) => it.pIdx === pIdx).reduce((a, it) => a + it.qtyMilli, 0),
      0,
    );
    const limit = p.lowLimit ?? 5;
    let final: number;
    if (p.finalMilli) {
      final = p.finalMilli;
    } else if (fractionalUnits.has(p.unit)) {
      final = int(Math.max(limit + 5, 8), Math.max(limit + 8, 30)) * 2000; // whole + half kg steps
    } else {
      final = int(Math.max(limit + 6, 12), Math.max(limit + 10, 55)) * 1000;
    }
    const total = sold + final;
    const opening = Math.min(
      total,
      Math.max(1000, Math.round((total * (0.32 + rnd() * 0.12)) / 1000) * 1000),
    );

    finalMilli[pIdx] = final;
    openingMilli[pIdx] = opening;
    stock[pIdx] = opening;
    added[pIdx] = opening;
    totalAdded[pIdx] = total;

    // Opening stock before the first sale.
    restocks.push({
      pIdx,
      qtyMilli: opening,
      date: dateStr(186),
      createdAt: at(dateStr(186), 10, 0),
      note: "Opening stock",
      supplier: null,
    });
  });

  // Walk the sales in order and top up stock when needed.
  for (const s of sales) {
    for (const it of s.items) {
      const pIdx = it.pIdx;
      if (stock[pIdx] < it.qtyMilli) {
        const deficit = it.qtyMilli - stock[pIdx];
        const chunk = Math.max(4000, Math.round((totalAdded[pIdx] * 0.16) / 1000) * 1000);
        const remaining = totalAdded[pIdx] - added[pIdx];
        const qty = Math.min(remaining, Math.max(deficit + chunk, chunk));
        if (qty > 0) {
          restocks.push({
            pIdx,
            qtyMilli: qty,
            date: s.date,
            createdAt: new Date(s.createdAt.getTime() - 2 * 3600000),
            note: "Stock lot",
            supplier: pick(suppliers),
          });
          stock[pIdx] += qty;
          added[pIdx] += qty;
        }
      }
      stock[pIdx] -= it.qtyMilli;
    }
  }

  // Add whatever is still needed to reach the planned final stock.
  productDefs.forEach((_, pIdx) => {
    const remaining = totalAdded[pIdx] - added[pIdx];
    if (remaining > 0) {
      const d = dateStr(int(2, 10));
      restocks.push({
        pIdx,
        qtyMilli: remaining,
        date: d,
        createdAt: at(d, int(9, 16), int(0, 59)),
        note: "Stock lot",
        supplier: pick(suppliers),
      });
      stock[pIdx] += remaining;
      added[pIdx] += remaining;
    }
  });

  restocks.sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.pIdx - b.pIdx,
  );
  return { finalMilli, restocks };
}

type KhataDraft = {
  customerIdx: number;
  type: "UDHAAR" | "PAYMENT";
  amount: number;
  date: string;
  createdAt: Date;
  note: string | null;
  saleId?: string;
};

function planPayments(udhaar: KhataDraft[], sales: SaleDraft[]): KhataDraft[] {
  const payments: KhataDraft[] = [];
  const today = dateStr(0);

  customers.forEach((c, cIdx) => {
    const mine = udhaar
      .filter((d) => d.customerIdx === cIdx)
      .sort((a, b) => a.date.localeCompare(b.date));
    if (mine.length === 0) return;
    const totalUdhaar = mine.reduce((sum, d) => sum + d.amount, 0);
    const earliest = mine[0].date;
    const maxDaysAgo = Math.max(0, daysAgoOf(earliest) - 1);

    let targetPaid: number;
    if (c.settle) {
      targetPaid = totalUdhaar;
    } else {
      const frac = 0.2 + rnd() * 0.35;
      targetPaid = Math.min(
        totalUdhaar - 150,
        Math.max(0, Math.round((totalUdhaar * frac) / 50) * 50),
      );
    }
    if (targetPaid <= 0) return;

    let paid = 0;
    const drafted: KhataDraft[] = [];
    for (let guard = 0; guard < 80 && paid < targetPaid; guard++) {
      const payDate = dateStr(int(0, maxDaysAgo));
      const udhaarUpTo = mine
        .filter((d) => d.date <= payDate)
        .reduce((sum, d) => sum + d.amount, 0);
      const paidUpTo = drafted
        .filter((p) => p.date <= payDate)
        .reduce((sum, p) => sum + p.amount, 0);
      const available = udhaarUpTo - paidUpTo;
      if (available <= 0) continue;
      const batch = pick([100, 150, 200, 250, 300, 500, 700, 1000]);
      const amount = Math.min(available, targetPaid - paid, batch);
      if (amount <= 0) continue;
      drafted.push({
        customerIdx: cIdx,
        type: "PAYMENT",
        amount,
        date: payDate,
        createdAt: at(payDate, int(10, 20), int(0, 59)),
        note: pick(payNotes),
      });
      paid += amount;
    }
    if (c.settle && paid < targetPaid) {
      const amount = targetPaid - paid;
      drafted.push({
        customerIdx: cIdx,
        type: "PAYMENT",
        amount,
        date: today,
        createdAt: at(today, 11, 30),
        note: "Full settlement",
      });
      paid += amount;
    }
    payments.push(...drafted);
  });

  // Keep `sales` referenced so the helper stays close to the sale timeline rules.
  void sales;
  return payments;
}

async function main() {
  const existing = await db.shop.findUnique({ where: { email: SAMPLE_EMAIL } });
  if (existing) {
    await db.shop.delete({ where: { id: existing.id } });
  }

  const sales = makeSaleDrafts();
  const { finalMilli, restocks } = planStock(sales);

  const passwordHash = await bcrypt.hash(SAMPLE_PASSWORD, 10);
  const shop = await db.shop.create({
    data: {
      shopName: "Sample Shop",
      ownerName: "Ramesh Kumar",
      phone: "9876543210",
      email: SAMPLE_EMAIL,
      passwordHash,
      address: "12, Main Bazaar, Near Bus Stand",
      billFooter: "Dhanyavaad. Phir aaiye.",
      lowStockLimit: 5,
    },
  });

  // Customers
  const createdCustomers: { id: string; name: string }[] = [];
  for (let i = 0; i < customers.length; i++) {
    const c = customers[i];
    const reminderDate =
      c.reminderInDays === undefined || c.reminderInDays === null
        ? null
        : dateStr(-c.reminderInDays);
    const created = await db.customer.create({
      data: {
        shopId: shop.id,
        name: c.name,
        phone: c.phone,
        address: c.address,
        note: c.note,
        reminderDate,
        createdAt: at(dateStr(210 + int(0, 20)), int(10, 18), int(0, 59)),
      },
    });
    createdCustomers.push({ id: created.id, name: created.name });
  }

  // Products with their final stock
  const createdProducts: { id: string; name: string }[] = [];
  for (let i = 0; i < productDefs.length; i++) {
    const p = productDefs[i];
    const created = await db.product.create({
      data: {
        shopId: shop.id,
        name: p.name,
        category: p.category,
        unit: p.unit,
        price: p.price,
        costPrice: p.cost,
        stockMilli: finalMilli[i],
        lowStockLimit: p.lowLimit ?? null,
        sku: p.sku,
        createdAt: at(dateStr(200), 9, 0),
      },
    });
    createdProducts.push({ id: created.id, name: created.name });
  }

  // Restock moves (opening stock + stock lots)
  await db.stockMove.createMany({
    data: restocks.map((r) => ({
      shopId: shop.id,
      productId: createdProducts[r.pIdx].id,
      type: "RESTOCK",
      qtyMilli: r.qtyMilli,
      date: r.date,
      createdAt: r.createdAt,
      note: r.note,
      supplier: r.supplier,
    })),
  });

  // Sales in bill number order, with matching udhaar khata entries
  const khataDrafts: KhataDraft[] = [];
  for (let i = 0; i < sales.length; i++) {
    const s = sales[i];
    const billNo = i + 1;
    const billText = String(billNo).padStart(4, "0");
    const customer = s.customerIdx != null ? createdCustomers[s.customerIdx] : null;

    const items = s.items.map((it) => {
      const p = productDefs[it.pIdx];
      return {
        productId: createdProducts[it.pIdx].id,
        name: p.name,
        unit: p.unit,
        qtyMilli: it.qtyMilli,
        rate: p.price,
        costPrice: p.cost,
        lineTotal: Math.round((it.qtyMilli * p.price) / 1000),
      };
    });
    const subTotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
    const total = subTotal - s.discount;

    const sale = await db.sale.create({
      data: {
        shopId: shop.id,
        billNo,
        customerId: customer?.id ?? null,
        customerName: customer?.name ?? null,
        date: s.date,
        createdAt: s.createdAt,
        paymentMode: s.paymentMode,
        subTotal,
        discount: s.discount,
        total,
        items: { create: items },
        moves: {
          create: items.map((it) => ({
            shopId: shop.id,
            productId: it.productId,
            type: "SALE",
            qtyMilli: -it.qtyMilli,
            date: s.date,
            createdAt: s.createdAt,
            note: `Bill ${billText}`,
          })),
        },
      },
    });

    if (s.paymentMode === "UDHAAR" && customer) {
      khataDrafts.push({
        customerIdx: s.customerIdx!,
        type: "UDHAAR",
        amount: total,
        date: s.date,
        createdAt: s.createdAt,
        note: `Bill ${billText}`,
        saleId: sale.id,
      });
    }
  }

  // Payments after the udhaar sales
  const udhaar = khataDrafts.filter((d) => d.type === "UDHAAR");
  const payments = planPayments(udhaar, sales);
  const entries: KhataDraft[] = [...khataDrafts, ...payments];

  await db.entry.createMany({
    data: entries.map((e) => ({
      customerId: createdCustomers[e.customerIdx].id,
      type: e.type,
      amount: e.amount,
      date: e.date,
      createdAt: e.createdAt,
      note: e.note,
      saleId: e.saleId ?? null,
    })),
  });

  const lowStock = productDefs.filter((p, i) => finalMilli[i] <= (p.lowLimit ?? 5) * 1000).length;
  const pending = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalUdhaar = udhaar.reduce((sum, d) => sum + d.amount, 0);

  console.log(
    `Sample shop ready: ${createdCustomers.length} customers, ${productDefs.length} products, ${sales.length} sales, ${entries.length} khata entries.`,
  );
  console.log(
    `Udhaar ${totalUdhaar}, payments ${pending}, pending baaki ${Math.max(totalUdhaar - pending, 0)}. Low stock items: ${lowStock}.`,
  );
  console.log(`Login: ${SAMPLE_EMAIL} / ${SAMPLE_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
