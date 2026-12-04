import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { HeroScene } from "@/components/home/HeroScene";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = {
  title: { absolute: "Kadr – okulary AI i rzutnik wideo" },
  alternates: { canonical: "/" },
};

const PROMISES = [
  {
    title: "Płatność przez Stripe",
    text: "Płacisz na stronie operatora płatności Stripe. Dane Twojej karty nie trafiają do naszego sklepu.",
  },
  {
    title: "14 dni na odstąpienie od umowy",
    text: "Kupując jako konsument, możesz zrezygnować z zakupu w ciągu 14 dni bez podawania przyczyny.",
    link: { href: "/zwroty-i-reklamacje", label: "Zasady zwrotów" },
  },
  {
    title: "Cała cena przed płatnością",
    text: "Przy produkcie widzisz cenę promocyjną, regularną i najniższą z 30 dni przed obniżką. Koszt dostawy – zanim zapłacisz.",
    link: { href: "/dostawa", label: "Dostawa i płatności" },
  },
];

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section aria-labelledby="hero-title" className="wrap pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
        <div className="intro grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h1 id="hero-title" className="t-display lg:col-span-8">
            Okulary AI i rzutnik wideo. Nic więcej.
          </h1>
          <div className="lg:col-span-4 lg:pb-2">
            <p className="t-lead max-w-md text-muted">
              W Kadrze kupisz dwa urządzenia: okulary z asystentem AI i rzutnik do filmów. Na oba trwa teraz obniżka o 50 zł.
            </p>
            <Link href="#produkty" className="btn btn-primary mt-7">
              Zobacz produkty
            </Link>
          </div>
        </div>
        <div className="mt-10 lg:mt-14">
          <HeroScene />
        </div>
      </section>

      {/* PRODUKTY */}
      <section id="produkty" aria-labelledby="produkty-title" className="wrap scroll-mt-20 pb-24 lg:pb-32">
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-10 lg:pt-14">
          <h2 id="produkty-title" className="t-h2">
            Produkty
          </h2>
          <p className="text-muted">Dwa urządzenia, każde 50 zł taniej.</p>
        </div>
        <div className="mt-10 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:mt-14 lg:gap-x-12">
          {PRODUCTS.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      {/* ZALETY */}
      <section aria-labelledby="zalety-title" className="bg-sand">
        <div className="wrap grid gap-12 py-20 lg:grid-cols-12 lg:gap-10 lg:py-28">
          <h2 id="zalety-title" className="t-h2 lg:col-span-4">
            Zakupy bez niespodzianek
          </h2>
          <ul className="grid gap-10 sm:grid-cols-3 sm:gap-8 lg:col-span-8">
            {PROMISES.map((item) => (
              <li key={item.title} className="border-t border-ink/80 pt-5">
                <h3 className="text-[1.125rem] font-medium leading-snug tracking-[-0.01em] [font-variation-settings:'wdth'_100]">{item.title}</h3>
                <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{item.text}</p>
                {item.link && (
                  <Link href={item.link.href} className="link-underline mt-4 inline-block text-[0.9375rem]">
                    {item.link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section aria-labelledby="cta-title" className="wrap py-24 text-center lg:py-36">
        <h2 id="cta-title" className="t-h1 mx-auto max-w-3xl">
          Sprawdź oba produkty z bliska
        </h2>
        <p className="t-lead mx-auto mt-5 max-w-xl text-muted">Zdjęcia, opis, zawartość zestawu i cena – wszystko na jednej stronie produktu.</p>
        <Link href="/sklep" className="btn btn-primary mt-9">
          Przejdź do sklepu
        </Link>
      </section>
    </>
  );
}
