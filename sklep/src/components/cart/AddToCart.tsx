"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
import { useCart } from "./CartProvider";
import { QuantityStepper } from "./QuantityStepper";

/** Wybór ilości i przycisk „Dodaj do koszyka” na stronie produktu. */
export function AddToCart({ product }: { product: Product }) {
  const { addItem, quantityOf, hydrated } = useCart();
  const [quantity, setQuantity] = useState(1);
  const inCart = quantityOf(product.slug);
  const available = Math.max(0, product.maxQuantity - inCart);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper value={Math.min(quantity, Math.max(1, available))} onChange={setQuantity} max={Math.max(1, available)} label={`Ilość: ${product.name}`} />
        <button
          type="button"
          className="btn btn-primary min-w-[14rem] flex-1 sm:flex-none"
          disabled={!hydrated || available === 0}
          onClick={() => {
            if (addItem(product.slug, Math.min(quantity, available)) > 0) setQuantity(1);
          }}
        >
          Dodaj do koszyka
        </button>
      </div>
      {hydrated && inCart > 0 && (
        <p className="t-small mt-3 text-muted">
          W koszyku: {inCart} szt.{available === 0 && ` To limit ${product.maxQuantity} szt. na jedno zamówienie.`}
        </p>
      )}
    </div>
  );
}
