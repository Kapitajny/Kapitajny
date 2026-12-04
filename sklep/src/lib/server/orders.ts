import "server-only";

import { createHash, randomInt, randomUUID } from "node:crypto";
import type { PricedLine } from "@/lib/cart";
import type { ValidCheckout } from "@/lib/validation";
import { getDb, transaction } from "./db";

export type OrderStatus = "pending" | "paid" | "cancelled" | "failed";

export interface ShippingDetails {
  name: string | null;
  line1: string | null;
  line2: string | null;
  postalCode: string | null;
  city: string | null;
  country: string | null;
  method: string | null;
}

export interface OrderRecord {
  id: string;
  number: string;
  idempotencyKey: string;
  payloadHash: string;
  status: OrderStatus;
  items: PricedLine[];
  subtotal: number;
  shippingAmount: number | null;
  total: number | null;
  currency: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  shipping: ShippingDetails | null;
  stripeSessionId: string | null;
  stripeSessionUrl: string | null;
  stripeSessionExpiresAt: number | null;
  stripePaymentIntentId: string | null;
  statusNote: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
}

type Row = Record<string, string | number | null>;

const num = (v: string | number | null) => (v === null ? null : Number(v));
const str = (v: string | number | null) => (v === null ? null : String(v));

function toRecord(row: Row): OrderRecord {
  return {
    id: row.id as string,
    number: row.number as string,
    idempotencyKey: row.idempotency_key as string,
    payloadHash: row.payload_hash as string,
    status: row.status as OrderStatus,
    items: JSON.parse(row.items_json as string) as PricedLine[],
    subtotal: Number(row.subtotal_amount),
    shippingAmount: num(row.shipping_amount),
    total: num(row.total_amount),
    currency: row.currency as string,
    customerName: str(row.customer_name),
    customerEmail: str(row.customer_email),
    customerPhone: str(row.customer_phone),
    shipping: row.shipping_json ? (JSON.parse(row.shipping_json as string) as ShippingDetails) : null,
    stripeSessionId: str(row.stripe_session_id),
    stripeSessionUrl: str(row.stripe_session_url),
    stripeSessionExpiresAt: num(row.stripe_session_expires_at),
    stripePaymentIntentId: str(row.stripe_payment_intent_id),
    statusNote: str(row.status_note),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    paidAt: str(row.paid_at),
  };
}

/** Odcisk treści zamówienia – ten sam klucz idempotencji musi oznaczać tę samą treść. */
export function hashCheckout(value: ValidCheckout): string {
  const canonical = JSON.stringify({ lines: value.lines.map((l) => [l.slug, l.quantity, l.unitPrice]), subtotal: value.subtotal });
  return createHash("sha256").update(canonical).digest("hex");
}

const NUMBER_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function generateOrderNumber(): string {
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += NUMBER_ALPHABET[randomInt(NUMBER_ALPHABET.length)];
  return `KD-${suffix}`;
}

function select(where: string, value: string): OrderRecord | null {
  const row = getDb().prepare(`SELECT * FROM orders WHERE ${where} = ?`).get(value) as Row | undefined;
  return row ? toRecord(row) : null;
}

export const findOrderById = (id: string) => select("id", id);
export const findOrderBySessionId = (sessionId: string) => select("stripe_session_id", sessionId);

/**
 * Tworzy zamówienie „oczekujące” albo zwraca istniejące o tym samym kluczu idempotencji
 * (ochrona przed podwójnym kliknięciem, odświeżeniem i ponowieniem żądania).
 */
export function createPendingOrder(value: ValidCheckout): { created: boolean; order: OrderRecord } {
  const payloadHash = hashCheckout(value);
  return transaction((db) => {
    const existing = db.prepare("SELECT * FROM orders WHERE idempotency_key = ?").get(value.idempotencyKey) as Row | undefined;
    if (existing) return { created: false, order: toRecord(existing) };

    const now = new Date().toISOString();
    const id = randomUUID();
    for (let attempt = 0; attempt < 5; attempt++) {
      const number = generateOrderNumber();
      if (db.prepare("SELECT 1 FROM orders WHERE number = ?").get(number)) continue;
      db.prepare(
        `INSERT INTO orders (id, number, idempotency_key, payload_hash, status, items_json, subtotal_amount, currency, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'pending', ?, ?, 'pln', ?, ?)`,
      ).run(id, number, value.idempotencyKey, payloadHash, JSON.stringify(value.lines), value.subtotal, now, now);
      return { created: true, order: toRecord(db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Row) };
    }
    throw new Error("Nie udało się wygenerować unikalnego numeru zamówienia.");
  });
}

export function attachCheckoutSession(orderId: string, session: { id: string; url: string | null; expiresAt: number }): void {
  getDb()
    .prepare(
      `UPDATE orders SET stripe_session_id = ?, stripe_session_url = ?, stripe_session_expires_at = ?, updated_at = ?
       WHERE id = ? AND status = 'pending'`,
    )
    .run(session.id, session.url, session.expiresAt, new Date().toISOString(), orderId);
}

export interface PaymentDetails {
  paymentIntentId: string | null;
  total: number;
  shippingAmount: number;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  shipping: ShippingDetails | null;
}

/** Oznacza zamówienie jako opłacone i zapisuje dane klienta z Stripe Checkout. */
export function markOrderPaid(orderId: string, details: PaymentDetails): boolean {
  const now = new Date().toISOString();
  const result = getDb()
    .prepare(
      `UPDATE orders SET status = 'paid', updated_at = ?, paid_at = ?, status_note = NULL,
         stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id),
         total_amount = ?, shipping_amount = ?, customer_name = ?, customer_email = ?, customer_phone = ?, shipping_json = ?
       WHERE id = ? AND status IN ('pending', 'failed', 'cancelled')`,
    )
    .run(
      now,
      now,
      details.paymentIntentId,
      details.total,
      details.shippingAmount,
      details.customerName,
      details.customerEmail,
      details.customerPhone,
      details.shipping ? JSON.stringify(details.shipping) : null,
      orderId,
    );
  return Number(result.changes) > 0;
}

/** Zmienia status tylko z dozwolonych stanów (np. `paid` nigdy nie wraca do `pending`). */
export function transitionOrder(orderId: string, to: Exclude<OrderStatus, "paid">, allowedFrom: OrderStatus[], note: string): boolean {
  const placeholders = allowedFrom.map(() => "?").join(", ");
  const result = getDb()
    .prepare(`UPDATE orders SET status = ?, updated_at = ?, status_note = ? WHERE id = ? AND status IN (${placeholders})`)
    .run(to, new Date().toISOString(), note, orderId, ...allowedFrom);
  return Number(result.changes) > 0;
}

export function setOrderNote(orderId: string, note: string): void {
  getDb().prepare("UPDATE orders SET status_note = ?, updated_at = ? WHERE id = ?").run(note, new Date().toISOString(), orderId);
}

/** Zapamiętuje zdarzenie Stripe. Zwraca `false`, jeśli było już przetworzone (duplikat). */
export function recordStripeEvent(eventId: string, type: string): boolean {
  const result = getDb().prepare("INSERT OR IGNORE INTO stripe_events (id, type, received_at) VALUES (?, ?, ?)").run(eventId, type, new Date().toISOString());
  return Number(result.changes) > 0;
}
