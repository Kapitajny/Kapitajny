"use client";

import { useCart } from "./CartProvider";

/** Szybkie dodanie 1 szt. z listy produktów. */
export function QuickAdd({ slug, name }: { slug: string; name: string }) {
  const { addItem, hydrated } = useCart();
  return (
    <button type="button" className="btn btn-sm btn-primary" disabled={!hydrated} onClick={() => addItem(slug, 1)} aria-label={`Dodaj do koszyka: ${name}`}>
      Dodaj do koszyka
    </button>
  );
}
