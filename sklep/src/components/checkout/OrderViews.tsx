"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatPrice } from "@/lib/money";
import { useCart } from "@/components/cart/CartProvider";
import { clearAttempt } from "./checkout-attempt";
import { useOrderStatus, type PublicOrder } from "./useOrderStatus";

function Shell({ label, title, children }: { label?: string; title: string; children: ReactNode }) {
  return (
    <div className="wrap max-w-3xl pb-24 pt-14 lg:pb-32 lg:pt-20">
      {label && <p className="text-muted">{label}</p>}
      <h1 className="t-h1 mt-3">{title}</h1>
      <div className="mt-8 text-[1.0625rem] leading-relaxed">{children}</div>
    </div>
  );
}

function OrderSummary({ order }: { order: PublicOrder }) {
  return (
    <dl className="mt-10 border-t border-line text-[0.9375rem] tnum">
      {order.items.map((item) => (
        <div key={item.name} className="flex justify-between gap-4 border-b border-line py-3.5">
          <dt>
            {item.name} × {item.quantity}
          </dt>
          <dd>{formatPrice(item.lineTotal)}</dd>
        </div>
      ))}
      {order.shippingAmount !== null && (
        <div className="flex justify-between gap-4 border-b border-line py-3.5">
          <dt className="text-muted">Dostawa{order.shippingCity ? ` – ${order.shippingCity}` : ""}</dt>
          <dd>{order.shippingAmount === 0 ? "Bezpłatna" : formatPrice(order.shippingAmount)}</dd>
        </div>
      )}
      <div className="flex justify-between gap-4 py-4 font-medium">
        <dt>{order.total !== null ? "Zapłacono" : "Wartość produktów"}</dt>
        <dd>{formatPrice(order.total ?? order.subtotal)}</dd>
      </div>
    </dl>
  );
}

export function OrderSuccessView() {
  const sessionId = useSearchParams().get("session_id");
  const { state, reload } = useOrderStatus(sessionId ? `session_id=${encodeURIComponent(sessionId)}` : null, { poll: true });
  const { clearCart, hydrated } = useCart();
  const cleared = useRef(false);

  const paid = state.kind === "ready" && state.order.status === "paid";
  useEffect(() => {
    // Koszyk czyścimy dopiero po potwierdzeniu płatności przez operatora.
    if (paid && hydrated && !cleared.current) {
      cleared.current = true;
      clearCart();
      clearAttempt();
    }
  }, [paid, hydrated, clearCart]);

  if (state.kind === "loading") return <Shell title="Sprawdzamy płatność…">To potrwa tylko chwilę.</Shell>;
  if (state.kind === "error")
    return (
      <Shell title="Nie możemy wyświetlić zamówienia">
        <p>{state.message}</p>
        <Link href="/koszyk" className="btn btn-primary mt-8">
          Wróć do koszyka
        </Link>
      </Shell>
    );

  const { order } = state;
  if (order.status === "paid") {
    return (
      <Shell label={`Zamówienie ${order.number}`} title="Dziękujemy, zamówienie opłacone">
        <p>Płatność została potwierdzona. Potwierdzenie zamówienia wyślemy na adres e-mail podany przy płatności.</p>
        <OrderSummary order={order} />
        <Link href="/" className="btn btn-outline mt-6">
          Wróć na stronę główną
        </Link>
      </Shell>
    );
  }
  if (order.status === "pending") {
    return (
      <Shell label={`Zamówienie ${order.number}`} title="Czekamy na potwierdzenie płatności">
        <p aria-live="polite">
          Operator płatności jeszcze nie potwierdził transakcji. Ta strona odświeży się sama.
          {state.slow && " Trwa to dłużej niż zwykle – przy płatności przelewem potwierdzenie może przyjść później."}
        </p>
        <button type="button" onClick={reload} className="btn btn-outline mt-8">
          Sprawdź ponownie
        </button>
      </Shell>
    );
  }
  return (
    <Shell label={`Zamówienie ${order.number}`} title="Płatność nie powiodła się">
      <p>Środki nie zostały pobrane. Produkty nadal są w Twoim koszyku.</p>
      <Link href="/koszyk" className="btn btn-primary mt-8">
        Wróć do koszyka
      </Link>
    </Shell>
  );
}

export function OrderCancelledView() {
  const orderId = useSearchParams().get("order");
  const { state, reload } = useOrderStatus(orderId ? `order=${encodeURIComponent(orderId)}` : null, { poll: false });
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelOrder = async () => {
    if (!orderId) return;
    setCancelling(true);
    setError(null);
    try {
      const response = await fetch("/api/orders/cancel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data?.error?.message ?? "Nie udało się anulować zamówienia.");
      clearAttempt();
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Nie udało się anulować zamówienia.");
    }
    setCancelling(false);
  };

  if (state.kind === "loading") return <Shell title="Sprawdzamy zamówienie…">To potrwa tylko chwilę.</Shell>;
  if (state.kind === "error" || state.order.status === "cancelled" || state.order.status === "failed") {
    return (
      <Shell title="Płatność nie została dokończona">
        <p>Środki nie zostały pobrane. Produkty nadal są w Twoim koszyku.</p>
        <Link href="/koszyk" className="btn btn-primary mt-8">
          Wróć do koszyka
        </Link>
      </Shell>
    );
  }
  const { order } = state;
  if (order.status === "paid") {
    return (
      <Shell label={`Zamówienie ${order.number}`} title="To zamówienie jest już opłacone">
        <p>Operator płatności potwierdził transakcję – nie musisz płacić ponownie.</p>
        <OrderSummary order={order} />
      </Shell>
    );
  }
  return (
    <Shell label={`Zamówienie ${order.number}`} title="Płatność przerwana">
      <p>Nie pobraliśmy żadnych środków. Możesz wrócić do płatności albo anulować to zamówienie.</p>
      <OrderSummary order={order} />
      <div className="mt-6 flex flex-wrap gap-3">
        {order.resumeUrl ? (
          <a href={order.resumeUrl} className="btn btn-primary">
            Wróć do płatności
          </a>
        ) : (
          <Link href="/koszyk" className="btn btn-primary">
            Wróć do koszyka
          </Link>
        )}
        <button type="button" onClick={cancelOrder} disabled={cancelling} className="btn btn-outline">
          {cancelling ? "Anulujemy…" : "Anuluj zamówienie"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-danger">
          {error}
        </p>
      )}
    </Shell>
  );
}
