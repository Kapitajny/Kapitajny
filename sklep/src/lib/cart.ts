import { getProduct, PRODUCTS, type Product } from "@/data/products";

/**
 * Wycena koszyka – wspólna dla przeglądarki (podgląd) i serwera (kwota płatności).
 * Ceny zawsze pochodzą z katalogu `data/products.ts`, nigdy z danych przesłanych przez klienta.
 */

export interface CartItemInput {
  slug: string;
  quantity: number;
}

export interface PricedLine {
  slug: Product["slug"];
  name: string;
  quantity: number;
  unitPrice: number;
  regularUnitPrice: number;
  lineTotal: number;
  lineRegularTotal: number;
}

export interface PricedCart {
  lines: PricedLine[];
  itemCount: number;
  /** Suma według cen promocyjnych – kwota za produkty. */
  subtotal: number;
  /** Suma według cen regularnych. */
  regularSubtotal: number;
  /** Łączna oszczędność. */
  savings: number;
}

/** Łączny limit sztuk w jednym zamówieniu. */
export const MAX_ITEMS_PER_ORDER = PRODUCTS.reduce((sum, p) => sum + p.maxQuantity, 0);

export function clampQuantity(product: Product, quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.max(1, Math.min(product.maxQuantity, Math.round(quantity)));
}

export function priceLine(product: Product, quantity: number): PricedLine {
  return {
    slug: product.slug,
    name: product.name,
    quantity,
    unitPrice: product.price,
    regularUnitPrice: product.regularPrice,
    lineTotal: product.price * quantity,
    lineRegularTotal: product.regularPrice * quantity,
  };
}

/** Wycena dla interfejsu: pomija nieznane produkty, przycina ilości do limitów, łączy duplikaty. */
export function priceCart(items: CartItemInput[]): PricedCart {
  const merged = new Map<string, number>();
  for (const item of items) {
    const product = getProduct(item?.slug);
    if (!product) continue;
    merged.set(product.slug, (merged.get(product.slug) ?? 0) + (Number(item.quantity) || 0));
  }
  const lines: PricedLine[] = [];
  // Kolejność jak w katalogu – stabilna niezależnie od kolejności dodawania.
  for (const product of PRODUCTS) {
    const quantity = merged.get(product.slug);
    if (quantity === undefined || quantity <= 0) continue;
    lines.push(priceLine(product, clampQuantity(product, quantity)));
  }
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const regularSubtotal = lines.reduce((s, l) => s + l.lineRegularTotal, 0);
  return {
    lines,
    itemCount: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal,
    regularSubtotal,
    savings: regularSubtotal - subtotal,
  };
}
