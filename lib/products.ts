import { db } from "@/lib/db";

export type ProductRow = {
  id: string;
  name: string;
  category: string | null;
  unit: string;
  price: number;
  costPrice: number;
  stockMilli: number;
  lowStockLimit: number | null;
  sku: string | null;
  archived: boolean;
  createdAt: Date;
};

const productSelect = {
  id: true,
  name: true,
  category: true,
  unit: true,
  price: true,
  costPrice: true,
  stockMilli: true,
  lowStockLimit: true,
  sku: true,
  archived: true,
  createdAt: true,
} as const;

export async function getProducts(shopId: string): Promise<ProductRow[]> {
  return db.product.findMany({
    where: { shopId },
    orderBy: [{ archived: "asc" }, { name: "asc" }],
    select: productSelect,
  });
}

export async function getProduct(shopId: string, productId: string): Promise<ProductRow | null> {
  return db.product.findFirst({
    where: { id: productId, shopId },
    select: productSelect,
  });
}

export type RestockRow = {
  id: string;
  qtyMilli: number;
  note: string | null;
  supplier: string | null;
  date: string;
  createdAt: Date;
};

export async function getRestocks(shopId: string, productId: string, take = 6): Promise<RestockRow[]> {
  return db.stockMove.findMany({
    where: { shopId, productId, type: "RESTOCK" },
    orderBy: [{ createdAt: "desc" }],
    take,
    select: { id: true, qtyMilli: true, note: true, supplier: true, date: true, createdAt: true },
  });
}
