import { getProduct } from "@/data/products";
import { priceLine, type PricedLine } from "./cart";

/** Dane przesyłane przez przeglądarkę do POST /api/checkout. Ceny nie są przyjmowane. */
export interface CheckoutRequest {
  items?: unknown;
  acceptTerms?: unknown;
  idempotencyKey?: unknown;
}

export interface ValidCheckout {
  lines: PricedLine[];
  subtotal: number;
  idempotencyKey: string;
}

export type CheckoutValidation = { ok: true; value: ValidCheckout } | { ok: false; field: string; message: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Ścisła walidacja zamówienia po stronie serwera. W odróżnieniu od `priceCart` niczego
 * nie poprawia „po cichu” – nieprawidłowa ilość albo nieznany produkt to błąd.
 */
export function validateCheckout(body: CheckoutRequest): CheckoutValidation {
  if (body.acceptTerms !== true) {
    return { ok: false, field: "acceptTerms", message: "Zaakceptuj regulamin sklepu, aby przejść do płatności." };
  }
  if (typeof body.idempotencyKey !== "string" || !UUID.test(body.idempotencyKey)) {
    return { ok: false, field: "idempotencyKey", message: "Nieprawidłowy identyfikator próby płatności. Odśwież stronę." };
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return { ok: false, field: "items", message: "Koszyk jest pusty." };
  }
  if (body.items.length > 10) {
    return { ok: false, field: "items", message: "Nieprawidłowa zawartość koszyka." };
  }

  const seen = new Set<string>();
  const lines: PricedLine[] = [];
  for (const raw of body.items as { slug?: unknown; quantity?: unknown }[]) {
    const product = getProduct(raw?.slug);
    if (!product) return { ok: false, field: "items", message: "Koszyk zawiera produkt, którego nie ma w ofercie. Odśwież stronę." };
    if (seen.has(product.slug)) return { ok: false, field: "items", message: "Nieprawidłowa zawartość koszyka." };
    seen.add(product.slug);
    const quantity = raw.quantity;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > product.maxQuantity) {
      return { ok: false, field: "items", message: `${product.name}: możesz zamówić od 1 do ${product.maxQuantity} szt.` };
    }
    lines.push(priceLine(product, quantity));
  }

  return {
    ok: true,
    value: {
      lines,
      subtotal: lines.reduce((s, l) => s + l.lineTotal, 0),
      idempotencyKey: body.idempotencyKey.toLowerCase(),
    },
  };
}

/* ------------------------------------------------------------------------------------------------
 * Formularz kontaktowy
 * ---------------------------------------------------------------------------------------------- */

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const CONTACT_LIMITS = { name: 100, email: 254, message: 3000, messageMin: 10 } as const;

export function validateContact(input: Partial<Record<keyof ContactInput, unknown>>): { ok: true; value: ContactInput } | { ok: false; errors: ContactErrors } {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const errors: ContactErrors = {};

  if (name.length < 2) errors.name = "Wpisz imię (co najmniej 2 znaki).";
  else if (name.length > CONTACT_LIMITS.name) errors.name = `Imię może mieć najwyżej ${CONTACT_LIMITS.name} znaków.`;

  if (!email) errors.email = "Wpisz adres e-mail, abyśmy mogli odpowiedzieć.";
  else if (email.length > CONTACT_LIMITS.email || !EMAIL.test(email)) errors.email = "Sprawdź adres e-mail – powinien wyglądać jak nazwa@domena.pl.";

  if (message.length < CONTACT_LIMITS.messageMin) errors.message = `Wiadomość powinna mieć co najmniej ${CONTACT_LIMITS.messageMin} znaków.`;
  else if (message.length > CONTACT_LIMITS.message) errors.message = `Wiadomość może mieć najwyżej ${CONTACT_LIMITS.message} znaków.`;

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value: { name, email, message } };
}
