import "server-only";

import { SHIPPING_COUNTRIES, SHIPPING_OPTIONS } from "@/config/shipping";
import type { ValidCheckout } from "@/lib/validation";
import { transaction } from "./db";
import { getCheckoutReadiness } from "./env";
import {
  attachCheckoutSession,
  createPendingOrder,
  findOrderById,
  findOrderBySessionId,
  hashCheckout,
  markOrderPaid,
  recordStripeEvent,
  setOrderNote,
  transitionOrder,
  type OrderRecord,
  type OrderStatus,
  type ShippingDetails,
} from "./orders";
import { getStripe, type Stripe } from "./stripe";

/** Sesja Stripe Checkout wygasa po 30 minutach (minimum dopuszczane przez Stripe). */
const SESSION_TTL_SECONDS = 30 * 60;

export class CheckoutError extends Error {
  constructor(
    public readonly code: "PAYMENTS_NOT_CONFIGURED" | "SHIPPING_NOT_CONFIGURED" | "ATTEMPT_CLOSED" | "PAYLOAD_MISMATCH" | "ALREADY_PAID" | "PROVIDER_ERROR",
    message: string,
    public readonly status: number,
    public readonly orderId?: string,
  ) {
    super(message);
  }
}

export type CheckoutResult = { url: string; orderId: string };

/**
 * Tworzy (lub wznawia) zamówienie i sesję płatności Stripe Checkout.
 * Kwoty pochodzą wyłącznie z katalogu przeliczonego na serwerze (`ValidCheckout`).
 * Adres dostawy, telefon i e-mail klient podaje na stronie Stripe.
 */
export async function startCheckout(value: ValidCheckout, siteUrl: string): Promise<CheckoutResult> {
  const readiness = getCheckoutReadiness();
  const stripe = getStripe();
  if (!readiness.ready || !stripe) {
    const reason = readiness.ready ? "PAYMENTS_NOT_CONFIGURED" : readiness.reason;
    const message = readiness.ready ? "Płatności online nie są jeszcze uruchomione." : readiness.message;
    throw new CheckoutError(reason, message, 503);
  }

  const { order } = createPendingOrder(value);
  if (order.payloadHash !== hashCheckout(value)) {
    throw new CheckoutError("PAYLOAD_MISMATCH", "Koszyk zmienił się od poprzedniej próby płatności.", 409);
  }
  if (order.status === "paid") throw new CheckoutError("ALREADY_PAID", "To zamówienie zostało już opłacone.", 409, order.id);
  if (order.status !== "pending") throw new CheckoutError("ATTEMPT_CLOSED", "Poprzednia próba płatności została zamknięta.", 409);

  // Wznowienie: ta sama, wciąż aktywna sesja zamiast nowego zamówienia.
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (order.stripeSessionUrl && order.stripeSessionExpiresAt && order.stripeSessionExpiresAt - 60 > nowSeconds) {
    return { url: order.stripeSessionUrl, orderId: order.id };
  }
  if (order.stripeSessionId) throw new CheckoutError("ATTEMPT_CLOSED", "Sesja płatności wygasła.", 409);

  const session = await createStripeSession(stripe, order, value, siteUrl);
  if (!session.url) throw new CheckoutError("PROVIDER_ERROR", "Operator płatności nie zwrócił adresu płatności.", 502);
  attachCheckoutSession(order.id, { id: session.id, url: session.url, expiresAt: session.expires_at });
  return { url: session.url, orderId: order.id };
}

function shippingOptionsParam(): Stripe.Checkout.SessionCreateParams.ShippingOption[] {
  return SHIPPING_OPTIONS.map((option) => ({
    shipping_rate_data: {
      type: "fixed_amount",
      display_name: option.label,
      fixed_amount: { amount: option.price, currency: "pln" },
      metadata: { option_id: option.id },
      ...(option.minDays && option.maxDays
        ? {
            delivery_estimate: {
              minimum: { unit: "business_day", value: option.minDays },
              maximum: { unit: "business_day", value: option.maxDays },
            },
          }
        : {}),
    },
  }));
}

async function createStripeSession(stripe: Stripe, order: OrderRecord, value: ValidCheckout, siteUrl: string) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    locale: "pl",
    currency: "pln",
    client_reference_id: order.id,
    expires_at: expiresAt,
    line_items: value.lines.map((line) => ({
      quantity: line.quantity,
      price_data: {
        currency: "pln",
        unit_amount: line.unitPrice,
        product_data: { name: line.name, metadata: { slug: line.slug } },
      },
    })),
    shipping_address_collection: { allowed_countries: [...SHIPPING_COUNTRIES] },
    shipping_options: shippingOptionsParam(),
    phone_number_collection: { enabled: true },
    billing_address_collection: "auto",
    metadata: { order_id: order.id, order_number: order.number },
    payment_intent_data: {
      description: `Kadr – zamówienie ${order.number}`,
      metadata: { order_id: order.id, order_number: order.number },
    },
    custom_text: {
      submit: { message: `Zamówienie ${order.number}. Płacąc, składasz zamówienie z obowiązkiem zapłaty.` },
    },
    success_url: `${siteUrl}/zamowienie/sukces?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/zamowienie/anulowano?order=${order.id}`,
  };

  try {
    // Automatyczne ponowienia tego samego żądania nie utworzą drugiej sesji.
    return await stripe.checkout.sessions.create(params, { idempotencyKey: `checkout-${order.id}-${expiresAt}` });
  } catch (error) {
    console.error("[checkout] Stripe error", error);
    throw new CheckoutError("PROVIDER_ERROR", "Nie udało się połączyć z operatorem płatności. Spróbuj ponownie za chwilę.", 502);
  }
}

/* ------------------------------------------------------------------------------------------------
 * Webhook
 * ---------------------------------------------------------------------------------------------- */

function orderForSession(session: Stripe.Checkout.Session): OrderRecord | null {
  const byId = session.metadata?.order_id ? findOrderById(session.metadata.order_id) : null;
  return byId ?? findOrderBySessionId(session.id);
}

function paymentIntentId(session: Stripe.Checkout.Session): string | null {
  const pi = session.payment_intent;
  return typeof pi === "string" ? pi : (pi?.id ?? null);
}

function shippingDetails(session: Stripe.Checkout.Session, shippingAmount: number): ShippingDetails | null {
  const details = session.collected_information?.shipping_details;
  if (!details) return null;
  // Nazwę metody dostawy rozpoznajemy po kwocie, jeśli jest jednoznaczna.
  const byPrice = SHIPPING_OPTIONS.filter((o) => o.price === shippingAmount);
  return {
    name: details.name ?? null,
    line1: details.address?.line1 ?? null,
    line2: details.address?.line2 ?? null,
    postalCode: details.address?.postal_code ?? null,
    city: details.address?.city ?? null,
    country: details.address?.country ?? null,
    method: byPrice.length === 1 ? byPrice[0].label : null,
  };
}

function markPaid(order: OrderRecord, session: Stripe.Checkout.Session): void {
  const shippingAmount = session.shipping_cost?.amount_total ?? 0;
  const subtotalMatches = session.amount_subtotal === order.subtotal;
  const totalMatches = session.amount_total === order.subtotal + shippingAmount;
  if (!subtotalMatches || !totalMatches || session.currency?.toLowerCase() !== order.currency) {
    // Nie oznaczamy jako opłacone – kwota nie zgadza się z zamówieniem. Wymaga ręcznej weryfikacji.
    console.error(`[webhook] Kwota sesji ${session.id} (${session.amount_subtotal}/${session.amount_total} ${session.currency}) ≠ zamówienie ${order.number}`);
    setOrderNote(order.id, "Kwota płatności niezgodna z zamówieniem – wymaga weryfikacji w panelu Stripe.");
    return;
  }
  markOrderPaid(order.id, {
    paymentIntentId: paymentIntentId(session),
    total: session.amount_total ?? order.subtotal,
    shippingAmount,
    customerName: session.customer_details?.name ?? null,
    customerEmail: session.customer_details?.email?.toLowerCase() ?? null,
    customerPhone: session.customer_details?.phone ?? null,
    shipping: shippingDetails(session, shippingAmount),
  });
}

/**
 * Przetwarza zweryfikowane zdarzenie Stripe. Idempotentne: każde zdarzenie jest
 * zapisywane w tej samej transakcji co zmiana statusu, więc duplikaty są ignorowane.
 */
export function handleStripeEvent(event: Stripe.Event): { handled: boolean; duplicate: boolean } {
  return transaction(() => {
    if (!recordStripeEvent(event.id, event.type)) return { handled: false, duplicate: true };

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const order = orderForSession(session);
        if (!order) break;
        // Płatności asynchroniczne (np. przelew) kończą się później – czekamy na async_payment_succeeded.
        if (session.payment_status === "paid") markPaid(order, session);
        return { handled: true, duplicate: false };
      }
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object;
        const order = orderForSession(session);
        if (!order) break;
        markPaid(order, session);
        return { handled: true, duplicate: false };
      }
      case "checkout.session.async_payment_failed": {
        const order = orderForSession(event.data.object);
        if (!order) break;
        transitionOrder(order.id, "failed", ["pending"], "Płatność odrzucona przez operatora.");
        return { handled: true, duplicate: false };
      }
      case "checkout.session.expired": {
        const order = orderForSession(event.data.object);
        if (!order) break;
        transitionOrder(order.id, "cancelled", ["pending"], "Sesja płatności wygasła lub została anulowana.");
        return { handled: true, duplicate: false };
      }
    }
    return { handled: false, duplicate: false };
  });
}

/* ------------------------------------------------------------------------------------------------
 * Anulowanie przez klienta (przed opłaceniem)
 * ---------------------------------------------------------------------------------------------- */

export async function cancelPendingOrder(orderId: string): Promise<OrderStatus | null> {
  const order = findOrderById(orderId);
  if (!order) return null;
  if (order.status !== "pending") return order.status;

  const stripe = getStripe();
  if (stripe && order.stripeSessionId) {
    try {
      // Wygaszenie sesji gwarantuje, że po anulowaniu nie da się już jej opłacić.
      await stripe.checkout.sessions.expire(order.stripeSessionId);
    } catch (error) {
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId).catch(() => null);
      if (!session || session.status !== "expired") {
        console.warn("[cancel] Nie można wygasić sesji", order.stripeSessionId, error);
        return findOrderById(orderId)?.status ?? null;
      }
    }
  }
  transitionOrder(order.id, "cancelled", ["pending"], "Anulowane przez klienta przed płatnością.");
  return findOrderById(orderId)?.status ?? null;
}

/* ------------------------------------------------------------------------------------------------
 * Widok publiczny zamówienia (bez danych osobowych poza imieniem i miastem dostawy)
 * ---------------------------------------------------------------------------------------------- */

export interface PublicOrder {
  id: string;
  number: string;
  status: OrderStatus;
  items: { name: string; quantity: number; lineTotal: number }[];
  subtotal: number;
  shippingAmount: number | null;
  total: number | null;
  shippingCity: string | null;
  /** Adres wznowienia płatności – tylko dla aktywnej, nieopłaconej sesji. */
  resumeUrl: string | null;
}

export function toPublicOrder(order: OrderRecord): PublicOrder {
  const active =
    order.status === "pending" && !!order.stripeSessionUrl && !!order.stripeSessionExpiresAt && order.stripeSessionExpiresAt - 60 > Date.now() / 1000;
  return {
    id: order.id,
    number: order.number,
    status: order.status,
    items: order.items.map((i) => ({ name: i.name, quantity: i.quantity, lineTotal: i.lineTotal })),
    subtotal: order.subtotal,
    shippingAmount: order.shippingAmount,
    total: order.total,
    shippingCity: order.shipping?.city ?? null,
    resumeUrl: active ? order.stripeSessionUrl : null,
  };
}
