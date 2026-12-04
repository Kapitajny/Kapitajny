"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { SHIPPING_OPTIONS } from "@/config/shipping";
import { getProduct, PRODUCTS } from "@/data/products";
import { formatPrice } from "@/lib/money";
import { getAttemptKey } from "@/components/checkout/checkout-attempt";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { InfoIcon } from "@/components/ui/Icons";
import { useCart } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";

type Readiness = { state: "loading" } | { state: "ready"; testMode: boolean } | { state: "unavailable"; message: string };

function useCheckoutReadiness(): Readiness {
  const [readiness, setReadiness] = useState<Readiness>({ state: "loading" });
  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkout", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { ready: boolean; testMode?: boolean; message?: string }) => {
        if (cancelled) return;
        setReadiness(data.ready ? { state: "ready", testMode: !!data.testMode } : { state: "unavailable", message: data.message ?? "Płatności są chwilowo niedostępne." });
      })
      .catch(() => !cancelled && setReadiness({ state: "unavailable", message: "Nie udało się połączyć ze sklepem. Sprawdź internet i odśwież stronę." }));
    return () => {
      cancelled = true;
    };
  }, []);
  return readiness;
}

function shippingSummary(): string {
  if (SHIPPING_OPTIONS.length === 0) return "Do ustalenia";
  const min = Math.min(...SHIPPING_OPTIONS.map((o) => o.price));
  if (min === 0 && SHIPPING_OPTIONS.every((o) => o.price === 0)) return "Bezpłatna";
  return SHIPPING_OPTIONS.length === 1 ? formatPrice(min) : `od ${formatPrice(min)}`;
}

export function CartView() {
  const cart = useCart();
  const router = useRouter();
  const readiness = useCheckoutReadiness();
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [termsError, setTermsError] = useState(false);
  const termsId = useId();

  if (!cart.hydrated) {
    return (
      <div className="mt-10 h-64 animate-pulse bg-sand/60" aria-busy="true">
        <span className="sr-only">Wczytywanie koszyka…</span>
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="mt-10 border-t border-line pt-10">
        <p className="t-h3">Twój koszyk jest pusty.</p>
        <p className="mt-3 max-w-md text-muted">Wybierz jeden z dwóch produktów – oba są teraz 50 zł taniej.</p>
        <ul className="mt-8 flex flex-wrap gap-3">
          {PRODUCTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/sklep/${p.slug}`} className="btn btn-outline btn-sm">
                {p.name} – {formatPrice(p.price)}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/sklep" className="btn btn-primary mt-8">
          Przejdź do sklepu
        </Link>
      </div>
    );
  }

  const canPay = readiness.state === "ready";

  const startPayment = async () => {
    setError(null);
    if (!accepted) {
      setTermsError(true);
      document.getElementById(termsId)?.focus();
      return;
    }
    setSubmitting(true);
    const items = cart.lines.map((l) => ({ slug: l.slug, quantity: l.quantity }));
    const fingerprint = JSON.stringify(items);
    const send = (idempotencyKey: string) =>
      fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, acceptTerms: true, idempotencyKey }),
      });
    try {
      let response = await send(getAttemptKey(fingerprint));
      let data = await response.json().catch(() => ({}));
      // Poprzednia próba została zamknięta (anulowana / wygasła) – zaczynamy nową.
      if (response.status === 409 && (data?.error?.code === "ATTEMPT_CLOSED" || data?.error?.code === "PAYLOAD_MISMATCH")) {
        response = await send(getAttemptKey(fingerprint, true));
        data = await response.json().catch(() => ({}));
      }
      if (response.ok && typeof data.url === "string") {
        window.location.assign(data.url);
        return;
      }
      if (data?.error?.code === "ALREADY_PAID" && data.orderId) {
        router.push(`/zamowienie/anulowano?order=${data.orderId}`);
        return;
      }
      setError(data?.error?.message ?? "Nie udało się rozpocząć płatności. Spróbuj ponownie.");
    } catch {
      setError("Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.");
    }
    setSubmitting(false);
  };

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-12">
      {/* Pozycje */}
      <section aria-labelledby="pozycje" className="lg:col-span-7">
        <h2 id="pozycje" className="sr-only">
          Produkty w koszyku
        </h2>
        <ul className="border-t border-line">
          {cart.lines.map((line) => {
            const product = getProduct(line.slug)!;
            const href = `/sklep/${line.slug}`;
            return (
              <li key={line.slug} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 border-b border-line py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                <Link href={href} tabIndex={-1} aria-hidden="true" className="plate block aspect-[4/3]">
                  <ProductPhoto image={product.images[0]} sizes="144px" padding="p-[10%]" />
                </Link>
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-[1.125rem] font-medium leading-snug">
                      <Link href={href} className="link">
                        {line.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-[0.9375rem] tnum">
                      <span className="sr-only">Cena za sztukę: {formatPrice(line.unitPrice)}, cena regularna {formatPrice(line.regularUnitPrice)}</span>
                      <span aria-hidden="true">
                        {formatPrice(line.unitPrice)} <s className="ml-1.5 text-muted">{formatPrice(line.regularUnitPrice)}</s>
                        <span className="ml-2 text-sage-ink">−{formatPrice(line.regularUnitPrice - line.unitPrice)}</span>
                      </span>
                    </p>
                    <div className="mt-4 flex items-center gap-4">
                      <QuantityStepper
                        size="sm"
                        value={line.quantity}
                        max={product.maxQuantity}
                        onChange={(q) => cart.setQuantity(line.slug, q)}
                        label={`Ilość: ${line.name}`}
                      />
                      <button type="button" onClick={() => cart.removeItem(line.slug)} className="link-underline text-[0.9375rem] text-muted hover:text-ink">
                        Usuń<span className="sr-only"> {line.name} z koszyka</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[1.125rem] font-medium tnum sm:text-right">
                    <span className="sr-only">Razem za pozycję: </span>
                    {formatPrice(line.lineTotal)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <Link href="/sklep" className="link-underline mt-6 inline-block text-[0.9375rem]">
          Kontynuuj zakupy
        </Link>
      </section>

      {/* Podsumowanie */}
      <section aria-labelledby="podsumowanie" className="lg:col-span-5">
        <div className="bg-sand p-6 sm:p-8 lg:sticky lg:top-28">
          <h2 id="podsumowanie" className="t-h3">
            Podsumowanie
          </h2>
          <dl className="mt-6 space-y-3 text-[0.9375rem] tnum" aria-live="polite">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Wartość w cenach regularnych</dt>
              <dd>{formatPrice(cart.regularSubtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-sage-ink">
              <dt>Obniżka</dt>
              <dd>−{formatPrice(cart.savings)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Produkty ({cart.itemCount} szt.)</dt>
              <dd>{formatPrice(cart.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Dostawa</dt>
              <dd>{shippingSummary()}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-sand-deep pt-4">
              <dt className="font-medium">Do zapłaty za produkty</dt>
              <dd className="text-[1.5rem] font-medium tracking-[-0.02em]">{formatPrice(cart.subtotal)}</dd>
            </div>
          </dl>
          <p className="t-small mt-2 text-muted">
            {SHIPPING_OPTIONS.length > 0 ? "Sposób dostawy wybierzesz w następnym kroku – jego koszt doliczymy przed płatnością." : "Koszt dostawy zobaczysz przed płatnością."}
          </p>

          <div className="mt-7">
            <label htmlFor={termsId} className="flex cursor-pointer gap-3 text-[0.9375rem] leading-snug">
              <input
                id={termsId}
                type="checkbox"
                checked={accepted}
                onChange={(e) => {
                  setAccepted(e.target.checked);
                  if (e.target.checked) setTermsError(false);
                }}
                aria-invalid={termsError || undefined}
                aria-describedby={termsError ? `${termsId}-error` : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#252525]"
              />
              <span>
                Akceptuję{" "}
                <Link href="/regulamin" className="link-underline" target="_blank">
                  regulamin sklepu
                </Link>{" "}
                i zapoznałem(-am) się z{" "}
                <Link href="/polityka-prywatnosci" className="link-underline" target="_blank">
                  polityką prywatności
                </Link>
                .
              </span>
            </label>
            {termsError && (
              <p id={`${termsId}-error`} className="mt-2 text-sm text-danger">
                Zaznacz akceptację regulaminu, aby przejść do płatności.
              </p>
            )}
          </div>

          <button type="button" onClick={startPayment} disabled={!canPay || submitting} className="btn btn-primary mt-6 w-full" aria-describedby="platnosc-info">
            {submitting ? "Przekierowujemy do płatności…" : "Przejdź do płatności"}
          </button>

          {error && (
            <p role="alert" className="mt-4 text-[0.9375rem] text-danger">
              {error}
            </p>
          )}

          <div id="platnosc-info" className="mt-4 text-sm text-muted">
            {readiness.state === "unavailable" ? (
              <p className="flex gap-2 text-ink" role="status">
                <InfoIcon size={18} className="mt-px shrink-0 text-sage-ink" />
                {readiness.message}
              </p>
            ) : (
              <p>
                Płatność na stronie Stripe. Tam podasz adres dostawy i dane do kontaktu.
                {readiness.state === "ready" && readiness.testMode && " Sklep działa w trybie testowym – płatności nie są pobierane."}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
