import Link from "next/link";
import { savingsOf, type Product } from "@/data/products";
import { formatPrice } from "@/lib/money";
import { QuickAdd } from "@/components/cart/QuickAdd";
import { Price } from "./Price";
import { ProductPhoto } from "./ProductPhoto";

/**
 * Karta produktu – plansza ze zdjęciem i podpis pod nią, bez ramek i cieni.
 * `withSummary` + `withQuickAdd` – wariant na stronę sklepu.
 */
export function ProductCard({
  product,
  headingLevel: Heading = "h3",
  withSummary,
  withQuickAdd,
  eager,
}: {
  product: Product;
  headingLevel?: "h2" | "h3";
  withSummary?: boolean;
  withQuickAdd?: boolean;
  eager?: boolean;
}) {
  const href = `/sklep/${product.slug}`;
  const savings = savingsOf(product);
  return (
    <article className="group flex flex-col">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="plate relative block aspect-[5/4]">
        <ProductPhoto
          image={product.images[0]}
          sizes="(min-width: 1024px) 44vw, (min-width: 640px) 50vw, 100vw"
          eager={eager}
          className="transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]"
        />
        {savings > 0 && (
          <span className="absolute left-4 top-4 rounded-full bg-paper px-3.5 py-2 text-[0.875rem] font-semibold leading-none text-sage-ink tnum sm:left-5 sm:top-5">
            <span className="sr-only">Promocja: </span>−{formatPrice(savings)}
          </span>
        )}
      </Link>

      <div className="mt-6 flex flex-1 flex-col">
        <Heading className="t-h3">
          <Link href={href} className="link">
            {product.name}
          </Link>
        </Heading>
        <p className="mt-2 max-w-md pb-1 text-muted">{withSummary ? product.summary : product.tagline}</p>
        <div className="mt-auto pt-5">
          <Price product={product} showBadge={false} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={href} className={`btn btn-sm ${withQuickAdd ? "btn-outline" : "btn-primary"}`} aria-label={`Zobacz produkt: ${product.name}`}>
            Zobacz produkt
          </Link>
          {withQuickAdd && <QuickAdd slug={product.slug} name={product.name} />}
        </div>
      </div>
    </article>
  );
}
