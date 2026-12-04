import { savingsOf, type Product } from "@/data/products";
import { formatPrice } from "@/lib/money";

/**
 * Cena promocyjna, przekreślona cena regularna i oszczędność.
 * Czytniki ekranu dostają pełne zdanie zamiast skreślenia (które nie jest odczytywane).
 */
export function Price({
  product,
  size = "md",
  showBadge = true,
}: {
  product: Pick<Product, "price" | "regularPrice">;
  size?: "md" | "lg";
  showBadge?: boolean;
}) {
  const savings = savingsOf(product);
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
      <p className="tnum">
        <span className="sr-only">
          Cena promocyjna {formatPrice(product.price)}, cena regularna {formatPrice(product.regularPrice)}.
        </span>
        <span aria-hidden="true" className={size === "lg" ? "text-[2rem] font-medium leading-none tracking-[-0.02em]" : "text-[1.375rem] font-medium leading-none"}>
          {formatPrice(product.price)}
        </span>
        <s aria-hidden="true" className={`ml-3 text-muted decoration-1 ${size === "lg" ? "text-[1.25rem]" : "text-[1.0625rem]"}`}>
          {formatPrice(product.regularPrice)}
        </s>
      </p>
      {showBadge && savings > 0 && <SavingsBadge amount={savings} />}
    </div>
  );
}

export function SavingsBadge({ amount, className = "" }: { amount: number; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-sage-tint px-2.5 py-1 text-[0.8125rem] font-semibold leading-none text-sage-ink tnum ${className}`}>
      <span className="sr-only">Oszczędzasz </span>−{formatPrice(amount)}
    </span>
  );
}
