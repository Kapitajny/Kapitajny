import { beforeEach, describe, expect, it, vi } from "vitest";

process.env.ORDERS_DB_PATH = ":memory:";
process.env.STRIPE_SECRET_KEY = "sk_test_dummy";

// Testy zakładają skonfigurowaną jedną opcję dostawy (w repozytorium lista jest pusta – uzupełnia ją sprzedawca).
vi.mock("@/config/shipping", () => ({
  SHIPPING_OPTIONS: [{ id: "kurier", label: "Kurier", price: 1500, minDays: 1, maxDays: 2 }],
  SHIPPING_COUNTRIES: ["PL"],
}));

const createSession = vi.fn();
const expireSession = vi.fn();
vi.mock("@/lib/server/stripe", () => ({
  getStripe: () => ({ checkout: { sessions: { create: createSession, expire: expireSession, retrieve: vi.fn() } } }),
}));

const { PRODUCTS, getProduct, savingsOf } = await import("@/data/products");
const { priceCart } = await import("@/lib/cart");
const { formatPrice } = await import("@/lib/money");
const { validateCheckout, validateContact } = await import("@/lib/validation");
const { getDb } = await import("@/lib/server/db");
const { findOrderById } = await import("@/lib/server/orders");
const { startCheckout, handleStripeEvent, cancelPendingOrder, toPublicOrder } = await import("@/lib/server/payments");

function valid(overrides: Record<string, unknown> = {}) {
  const result = validateCheckout({
    items: [
      { slug: "okulary-ai", quantity: 2 },
      { slug: "rzutnik-wideo", quantity: 1 },
    ],
    acceptTerms: true,
    idempotencyKey: crypto.randomUUID(),
    ...overrides,
  });
  if (!result.ok) throw new Error(result.message);
  return result.value;
}

let sessionCounter = 0;
beforeEach(() => {
  getDb().exec("DELETE FROM orders; DELETE FROM stripe_events;");
  createSession.mockReset();
  createSession.mockImplementation(async () => ({
    id: `cs_test_${++sessionCounter}`,
    url: `https://checkout.stripe.com/c/pay/cs_test_${sessionCounter}`,
    expires_at: Math.floor(Date.now() / 1000) + 1800,
  }));
  expireSession.mockReset();
});

function sessionEvent(type: string, orderId: string, extra: Record<string, unknown> = {}) {
  const order = findOrderById(orderId)!;
  return {
    id: `evt_${crypto.randomUUID()}`,
    type,
    data: {
      object: {
        id: order.stripeSessionId,
        metadata: { order_id: orderId },
        amount_subtotal: order.subtotal,
        amount_total: order.subtotal + 1500,
        shipping_cost: { amount_total: 1500 },
        currency: "pln",
        payment_status: "paid",
        payment_intent: "pi_test_1",
        customer_details: { name: "Anna Nowak", email: "Anna@Example.com", phone: "+48500000000" },
        collected_information: {
          shipping_details: { name: "Anna Nowak", address: { line1: "ul. Przykładowa 1", line2: null, postal_code: "00-001", city: "Warszawa", country: "PL" } },
        },
        ...extra,
      },
    },
  } as never;
}

describe("katalog i ceny", () => {
  it("zawiera dokładnie dwa produkty z wymaganymi cenami i rabatem 50 zł", () => {
    expect(PRODUCTS.map((p) => p.slug)).toEqual(["okulary-ai", "rzutnik-wideo"]);
    expect(getProduct("okulary-ai")).toMatchObject({ price: 34900, regularPrice: 39900 });
    expect(getProduct("rzutnik-wideo")).toMatchObject({ price: 24900, regularPrice: 29900 });
    for (const p of PRODUCTS) expect(savingsOf(p)).toBe(5000);
  });

  it("formatuje kwoty po polsku z niełamliwą spacją", () => {
    expect(formatPrice(34900)).toBe("349 zł");
    expect(formatPrice(109700)).toBe("1097 zł");
    expect(formatPrice(1250)).toBe("12,50 zł");
  });

  it("wycenia koszyk, łączy duplikaty, przycina ilości i pomija nieznane produkty", () => {
    const cart = priceCart([
      { slug: "rzutnik-wideo", quantity: 1 },
      { slug: "okulary-ai", quantity: 1 },
      { slug: "okulary-ai", quantity: 1 },
      { slug: "nieistniejacy", quantity: 3 },
    ]);
    expect(cart.lines.map((l) => [l.slug, l.quantity])).toEqual([
      ["okulary-ai", 2],
      ["rzutnik-wideo", 1],
    ]);
    expect(cart.subtotal).toBe(2 * 34900 + 24900);
    expect(cart.regularSubtotal).toBe(2 * 39900 + 29900);
    expect(cart.savings).toBe(15000);
    expect(priceCart([{ slug: "okulary-ai", quantity: 99 }]).lines[0].quantity).toBe(5);
  });
});

describe("walidacja", () => {
  it("wymaga akceptacji regulaminu i poprawnych ilości", () => {
    const key = crypto.randomUUID();
    expect(validateCheckout({ items: [{ slug: "okulary-ai", quantity: 1 }], acceptTerms: false, idempotencyKey: key })).toMatchObject({ ok: false, field: "acceptTerms" });
    expect(validateCheckout({ items: [{ slug: "okulary-ai", quantity: 6 }], acceptTerms: true, idempotencyKey: key })).toMatchObject({ ok: false, field: "items" });
    expect(validateCheckout({ items: [{ slug: "okulary-ai", quantity: 1.5 }], acceptTerms: true, idempotencyKey: key })).toMatchObject({ ok: false });
    expect(validateCheckout({ items: [], acceptTerms: true, idempotencyKey: key })).toMatchObject({ ok: false, field: "items" });
    expect(validateCheckout({ items: [{ slug: "x", quantity: 1 }], acceptTerms: true, idempotencyKey: key })).toMatchObject({ ok: false });
  });

  it("ignoruje cenę podsuniętą przez przeglądarkę", () => {
    const value = valid({ items: [{ slug: "okulary-ai", quantity: 1, price: 1, unitPrice: 1 }] });
    expect(value.subtotal).toBe(34900);
  });

  it("waliduje formularz kontaktowy", () => {
    expect(validateContact({ name: "Anna", email: "anna@example.com", message: "Pytanie o rzutnik wideo." })).toMatchObject({ ok: true });
    const bad = validateContact({ name: "", email: "zly-adres", message: "krótko" });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(Object.keys(bad.errors).sort()).toEqual(["email", "message", "name"]);
  });
});

describe("płatność Stripe Checkout", () => {
  it("tworzy zamówienie i sesję z cenami z serwera, adresem dostawy i opcją dostawy", async () => {
    const result = await startCheckout(valid(), "https://kadr.test");
    const order = findOrderById(result.orderId)!;
    expect(order.status).toBe("pending");
    expect(order.subtotal).toBe(94700);

    const params = createSession.mock.calls[0][0];
    expect(params.line_items.map((l: { price_data: { unit_amount: number }; quantity: number }) => [l.price_data.unit_amount, l.quantity])).toEqual([
      [34900, 2],
      [24900, 1],
    ]);
    expect(params.shipping_address_collection.allowed_countries).toEqual(["PL"]);
    expect(params.shipping_options[0].shipping_rate_data.fixed_amount).toEqual({ amount: 1500, currency: "pln" });
    expect(params.success_url).toBe("https://kadr.test/zamowienie/sukces?session_id={CHECKOUT_SESSION_ID}");
  });

  it("ponowienie z tym samym kluczem wznawia sesję zamiast tworzyć nowe zamówienie", async () => {
    const value = valid();
    const first = await startCheckout(value, "https://kadr.test");
    const second = await startCheckout(value, "https://kadr.test");
    expect(second).toEqual(first);
    expect(createSession).toHaveBeenCalledTimes(1);
  });

  it("ten sam klucz z inną zawartością koszyka jest odrzucany", async () => {
    const key = crypto.randomUUID();
    await startCheckout(valid({ idempotencyKey: key }), "https://kadr.test");
    await expect(startCheckout(valid({ idempotencyKey: key, items: [{ slug: "okulary-ai", quantity: 1 }] }), "https://kadr.test")).rejects.toMatchObject({
      code: "PAYLOAD_MISMATCH",
    });
  });
});

describe("webhook Stripe", () => {
  it("oznacza zamówienie jako opłacone i zapisuje dane dostawy", async () => {
    const { orderId } = await startCheckout(valid(), "https://kadr.test");
    expect(handleStripeEvent(sessionEvent("checkout.session.completed", orderId))).toEqual({ handled: true, duplicate: false });
    const order = findOrderById(orderId)!;
    expect(order.status).toBe("paid");
    expect(order.total).toBe(94700 + 1500);
    expect(order.shippingAmount).toBe(1500);
    expect(order.customerEmail).toBe("anna@example.com");
    expect(order.shipping).toMatchObject({ city: "Warszawa", postalCode: "00-001", method: "Kurier" });
    expect(toPublicOrder(order)).not.toHaveProperty("customerEmail");
  });

  it("nie oznacza opłacenia przy płatności asynchronicznej w toku ani przy niezgodnej kwocie", async () => {
    const { orderId } = await startCheckout(valid(), "https://kadr.test");
    handleStripeEvent(sessionEvent("checkout.session.completed", orderId, { payment_status: "unpaid" }));
    expect(findOrderById(orderId)!.status).toBe("pending");
    handleStripeEvent(sessionEvent("checkout.session.async_payment_succeeded", orderId, { amount_subtotal: 100 }));
    expect(findOrderById(orderId)!.status).toBe("pending");
    expect(findOrderById(orderId)!.statusNote).toMatch(/niezgodna/);
  });

  it("ignoruje duplikaty zdarzeń i obsługuje wygaśnięcie sesji", async () => {
    const { orderId } = await startCheckout(valid(), "https://kadr.test");
    const expired = sessionEvent("checkout.session.expired", orderId);
    handleStripeEvent(expired);
    expect(handleStripeEvent(expired)).toEqual({ handled: false, duplicate: true });
    expect(findOrderById(orderId)!.status).toBe("cancelled");
  });

  it("anulowanie przez klienta wygasza sesję Stripe", async () => {
    const { orderId } = await startCheckout(valid(), "https://kadr.test");
    expect(await cancelPendingOrder(orderId)).toBe("cancelled");
    expect(expireSession).toHaveBeenCalledOnce();
  });
});
