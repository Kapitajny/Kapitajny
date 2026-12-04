import type { Metadata } from "next";
import { PRODUCTS } from "@/data/products";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = {
  title: "Sklep",
  description: "Okulary AI za 349 zł i rzutnik wideo za 249 zł – oba produkty 50 zł taniej. Zobacz zdjęcia, opis i zawartość zestawu.",
  alternates: { canonical: "/sklep" },
};

export default function ShopPage() {
  return (
    <div className="wrap pb-24 pt-10 sm:pt-14 lg:pb-32 lg:pt-16">
      <header className="grid gap-6 border-b border-line pb-10 lg:grid-cols-12 lg:items-end lg:pb-14">
        <h1 className="t-h1 lg:col-span-7">Sklep</h1>
        <p className="t-lead max-w-md text-muted lg:col-span-5 lg:justify-self-end">
          Dwa produkty, każdy z obniżką o 50 zł. Dodaj do koszyka od razu albo zobacz szczegóły.
        </p>
      </header>
      <div className="mt-12 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:mt-16 lg:gap-x-12">
        {PRODUCTS.map((product) => (
          <ProductCard key={product.slug} product={product} headingLevel="h2" withSummary withQuickAdd eager />
        ))}
      </div>
    </div>
  );
}
