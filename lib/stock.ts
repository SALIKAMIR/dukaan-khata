/**
 * Stock helpers. Quantity is stored as integer thousandths ("milli"):
 * 1 piece = 1000, 2.5 kg = 2500. This keeps decimals exact.
 */

export const UNITS = ["PIECE", "PACKET", "KG", "GRAM", "LITRE"] as const;
export type Unit = (typeof UNITS)[number];

export const UNIT_LABEL: Record<Unit, string> = {
  PIECE: "piece",
  PACKET: "packet",
  KG: "kg",
  GRAM: "gram",
  LITRE: "litre",
};

/** kg, gram and litre can be sold in decimals. Piece and packet are whole. */
export const DECIMAL_UNITS: Unit[] = ["KG", "GRAM", "LITRE"];

export function isUnit(value: string): value is Unit {
  return (UNITS as readonly string[]).includes(value);
}

export function allowsDecimal(unit: string): boolean {
  return DECIMAL_UNITS.includes(unit as Unit);
}

export function unitLabel(unit: string): string {
  return UNIT_LABEL[unit as Unit] ?? unit.toLowerCase();
}

/** Format a quantity in milli units, e.g. 2500 KG -> "2.5", 3000 PIECE -> "3". */
export function qtyText(milli: number): string {
  const negative = milli < 0;
  const abs = Math.abs(milli);
  const whole = Math.floor(abs / 1000);
  const frac = abs % 1000;
  let text = String(whole);
  if (frac > 0) {
    text += "." + String(frac).padStart(3, "0").replace(/0+$/, "");
  }
  return negative ? "-" + text : text;
}

/** Quantity with unit, e.g. "2.5 kg". */
export function formatQty(milli: number, unit: string): string {
  return `${qtyText(milli)} ${unitLabel(unit)}`;
}

/**
 * Parse user input into milli units.
 * Whole numbers only for piece and packet. Up to 3 decimals otherwise.
 * Returns an error message when the input is not valid.
 */
export function parseQty(
  raw: string,
  unit: string,
  opts: { allowZero?: boolean } = {},
): { milli: number } | { error: string } {
  const text = raw.trim();
  if (!text) return { error: "Enter the quantity." };
  const decimalAllowed = allowsDecimal(unit);
  const pattern = decimalAllowed ? /^\d+(\.\d{1,3})?$/ : /^\d+$/;
  if (!pattern.test(text)) {
    return {
      error: decimalAllowed
        ? `Enter a number for ${unitLabel(unit)} (up to 3 decimals).`
        : `Enter a whole number for ${unitLabel(unit)}.`,
    };
  }
  const [wholePart, fracPart = ""] = text.split(".");
  const whole = Number(wholePart);
  if (!Number.isSafeInteger(whole) || whole > 1000000) {
    return { error: "Quantity is too large." };
  }
  const frac = Number((fracPart + "000").slice(0, 3));
  const milli = whole * 1000 + frac;
  if (milli <= 0 && !opts.allowZero) return { error: "Quantity must be more than zero." };
  return { milli };
}

/** A product is low stock when it is at or below its limit (product limit or shop default). */
export function isLowStock(
  product: { stockMilli: number; lowStockLimit: number | null; archived?: boolean },
  shopLimit: number,
): boolean {
  if (product.archived) return false;
  const limit = product.lowStockLimit ?? shopLimit;
  return product.stockMilli <= limit * 1000;
}

export function stockStatusText(
  product: { stockMilli: number; lowStockLimit: number | null; archived?: boolean },
  shopLimit: number,
): string {
  if (product.stockMilli <= 0) return "Out of stock";
  if (isLowStock(product, shopLimit)) return "Low stock";
  return "In stock";
}
