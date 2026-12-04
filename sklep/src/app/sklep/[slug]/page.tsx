import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getProduct, PRODUCTS, type Product } from "@/data/products";
import { formatPrice } from "@/lib/money";
import { AddToCart } from "@/components/cart/AddToCart";
import { Pending } from "@/components/legal/Pending";
import { Price } from "@/components/product/Price";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/sklep/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const description = `${product.summary} Cena ${formatPrice(product.price)} zamiast ${formatPrice(product.regularPrice)}.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/sklep/${product.slug}` },
    openGraph: { title: `${product.name} | Kadr`, description, images: [{ url: product.images[0].src, alt: product.images[0].alt }] },
  };
}

/** Dane strukturalne schema.org – cena i dostępność w wynikach wyszukiwania. */
function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    image: product.images.filter((i) => !i.zoom).map((i) => `${siteConfig.url}${i.src}`),
    brand: { "@type": "Brand", name: siteConfig.name },
    offers: {
      "@type": "Offer",
      url: `${siteConfig.url}/sklep/${product.slug}`,
      priceCurrency: "PLN",
      price: (product.price / 100).toFixed(2),
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-line py-12 lg:grid-cols-12 lg:gap-10 lg:py-16">
      <h2 id={id} className="t-h3 lg:col-span-4">
        {title}
      </h2>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

export default async function ProductPage({ params }: PageProps<"/sklep/[slug]">) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const other = PRODUCTS.find((p) => p.slug !== product.slug);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)).replace(/</g, "\\u003c") }} />

      <div className="wrap pb-10 pt-6 lg:pt-8">
        <nav aria-label="Ścieżka nawigacji" className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/sklep" className="link">
                Sklep
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} productName={product.name} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <h1 className="t-h1">{product.name}</h1>
              <p className="t-lead mt-4 text-muted">{product.tagline}</p>

              <div className="mt-8 border-t border-line pt-8">
                <Price product={product} size="lg" />
                <p className="t-small mt-3 text-muted">
                  Najniższa cena z 30 dni przed obniżką: <span className="tnum">{formatPrice(product.lowestPrice30Days)}</span>
                </p>
              </div>

              <div className="mt-8">
                <AddToCart product={product} />
              </div>

              <ul className="mt-8 space-y-2 border-t border-line pt-6 text-[0.9375rem] text-muted">
                <li>
                  Koszt i czas dostawy zobaczysz przed płatnością.{" "}
                  <Link href="/dostawa" className="link-underline text-ink">
                    Dostawa i płatności
                  </Link>
                </li>
                <li>
                  14 dni na odstąpienie od umowy.{" "}
                  <Link href="/zwroty-i-reklamacje" className="link-underline text-ink">
                    Zwroty i reklamacje
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap pb-8">
        <Section id="opis" title="Opis">
          <div className="max-w-2xl space-y-4 text-[1.0625rem] leading-relaxed">
            {product.description.map((paragraph, i) =>
              paragraph ? (
                <p key={i}>{paragraph}</p>
              ) : (
                <p key={i}>
                  <Pending>opis funkcji zgodny z dokumentacją producenta</Pending>
                </p>
              ),
            )}
          </div>
        </Section>

        <Section id="specyfikacja" title="Specyfikacja techniczna">
          <dl className="max-w-2xl">
            {product.specs.map((row) => (
              <div key={row.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b border-line py-3.5 first:pt-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <dt className="text-muted">{row.label}</dt>
                <dd>{row.value ?? <Pending />}</dd>
              </div>
            ))}
          </dl>
          <p className="t-small mt-5 max-w-2xl text-muted">Parametry uzupełniamy na podstawie dokumentacji producenta. Nie podajemy danych, których nie potwierdziliśmy.</p>
        </Section>

        <Section id="zestaw" title="W zestawie">
          <ul className="max-w-2xl">
            {product.inTheBox.map((item, i) => (
              <li key={i} className="flex items-center gap-3 border-b border-line py-3.5 first:pt-0">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                {item ?? <Pending>element zestawu</Pending>}
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {other && (
        <section aria-labelledby="inne-title" className="bg-sand">
          <div className="wrap grid gap-10 py-20 lg:grid-cols-12 lg:items-center lg:py-24">
            <div className="lg:col-span-4">
              <h2 id="inne-title" className="t-h2">
                Drugi produkt w sklepie
              </h2>
              <p className="mt-4 max-w-sm text-muted">Kadr sprzedaje tylko dwa urządzenia. Oto drugie z nich.</p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <div className="[&_.plate]:bg-paper">
                <ProductCard product={other} />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
