import Link from "next/link";
import { legalNav, seller } from "@/config/site";
import { PRODUCTS } from "@/data/products";
import { Logo } from "@/components/brand/Logo";
import { Pending } from "@/components/legal/Pending";

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[0.9375rem] font-medium text-paper [font-variation-settings:'wdth'_100] tracking-normal">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-[0.9375rem] text-paper/70">{children}</ul>
    </div>
  );
}

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-night text-paper">
      <div className="wrap pb-10 pt-16 lg:pt-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-4">
            <Link href="/" aria-label="Kadr – strona główna" className="inline-block">
              <Logo tone="dark" className="h-8 w-auto" title={null} />
            </Link>
            <p className="mt-6 max-w-sm text-[0.9375rem] leading-relaxed text-paper/70">
              Sklep z dwoma urządzeniami: okularami AI i rzutnikiem wideo. Każde opisujemy rzetelnie i sprzedajemy w jasnej cenie.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7 lg:col-span-7 lg:col-start-6">
            <FooterColumn title="Sklep">
              {PRODUCTS.map((p) => (
                <li key={p.slug}>
                  <Link href={`/sklep/${p.slug}`} className="link hover:text-paper">
                    {p.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/koszyk" className="link hover:text-paper">
                  Koszyk
                </Link>
              </li>
            </FooterColumn>
            <FooterColumn title="Informacje">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link hover:text-paper">
                    {item.label}
                  </Link>
                </li>
              ))}
            </FooterColumn>
            <FooterColumn title="Kontakt">
              <li>
                <Link href="/kontakt" className="link hover:text-paper">
                  Formularz kontaktowy
                </Link>
              </li>
              <li>{seller.email ? <a href={`mailto:${seller.email}`} className="link hover:text-paper">{seller.email}</a> : <Pending tone="dark">e-mail</Pending>}</li>
              <li>{seller.phone ? <a href={`tel:${seller.phone.replace(/\s/g, "")}`} className="link hover:text-paper">{seller.phone}</a> : <Pending tone="dark">telefon</Pending>}</li>
            </FooterColumn>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-paper/12 pt-6 text-sm text-paper/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} Kadr. Wszelkie prawa zastrzeżone.
          </p>
          <p>
            Sprzedawca:{" "}
            {seller.companyName ? (
              <>
                {seller.companyName}
                {seller.nip && `, NIP ${seller.nip}`}
              </>
            ) : (
              <Pending tone="dark">dane sprzedawcy</Pending>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
