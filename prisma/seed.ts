import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const SAMPLE_EMAIL = "shop@dukankhata.app";
const SAMPLE_PASSWORD = "khata1234";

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

const rnd = mulberry32(20261226);
const int = (min: number, max: number) => Math.floor(rnd() * (max - min + 1)) + min;
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rnd() * arr.length)];
}

type Draft = {
  type: "UDHAAR" | "PAYMENT";
  amount: number;
  note: string | null;
  date: string;
  createdAt: Date;
};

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

const udhaarNotes: (string | null)[] = [
  "Ration",
  "Grocery",
  "Monthly saman",
  "Atta, dal, tel",
  "Sugar and tea",
  null,
  null,
  "Household items",
];

const payNotes: (string | null)[] = ["Cash", "UPI", null, null, "Part payment", "Paid in cash"];

const amounts = [120, 180, 250, 320, 450, 560, 680, 850, 1200, 1500];

async function main() {
  const existing = await db.shop.findUnique({ where: { email: SAMPLE_EMAIL } });
  if (existing) {
    await db.shop.delete({ where: { id: existing.id } });
  }

  const passwordHash = await bcrypt.hash(SAMPLE_PASSWORD, 10);
  const shop = await db.shop.create({
    data: {
      shopName: "Sample Shop",
      ownerName: "Ramesh Kumar",
      phone: "9876543210",
      email: SAMPLE_EMAIL,
      passwordHash,
    },
  });

  let totalEntries = 0;

  for (const c of customers) {
    const entries: Draft[] = [];
    let remaining = 0;
    const n = int(3, 6);
    let day = int(55, 140);

    for (let i = 0; i < n; i++) {
      if (day < 0) break;
      const udDate = dateStr(day);
      const amount = pick(amounts);
      entries.push({
        type: "UDHAAR",
        amount,
        note: pick(udhaarNotes),
        date: udDate,
        createdAt: at(udDate, int(9, 19), int(0, 59)),
      });
      remaining += amount;

      if (rnd() < 0.72 && day >= 6) {
        const payDay = day - int(2, Math.min(10, day));
        const payDate = dateStr(payDay);
        const full = c.reminderInDays ? false : rnd() < 0.3;
        const raw = full
          ? remaining
          : Math.max(50, Math.round((remaining * (0.35 + rnd() * 0.4)) / 10) * 10);
        const payAmount = Math.min(remaining, raw);
        if (payAmount > 0) {
          entries.push({
            type: "PAYMENT",
            amount: payAmount,
            note: pick(payNotes),
            date: payDate,
            createdAt: at(payDate, int(10, 20), int(0, 59)),
          });
          remaining -= payAmount;
        }
      }

      day -= int(10, 24);
    }

    if (c.settle && remaining > 0) {
      const payDate = dateStr(int(0, 4));
      entries.push({
        type: "PAYMENT",
        amount: remaining,
        note: "Full settlement",
        date: payDate,
        createdAt: at(payDate, int(11, 19), int(0, 59)),
      });
      remaining = 0;
    }

    const reminderDate =
      c.reminderInDays === undefined || c.reminderInDays === null
        ? null
        : dateStr(-c.reminderInDays);

    await db.customer.create({
      data: {
        shopId: shop.id,
        name: c.name,
        phone: c.phone,
        address: c.address,
        note: c.note,
        reminderDate,
        createdAt: at(dateStr(160 + int(0, 30)), int(10, 18), int(0, 59)),
        entries: { create: entries },
      },
    });
    totalEntries += entries.length;
  }

  console.log(`Sample shop ready: ${customers.length} customers, ${totalEntries} entries.`);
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
