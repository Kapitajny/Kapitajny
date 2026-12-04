import type { Metadata } from "next";
import { seller } from "@/config/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { OrPending } from "@/components/legal/Pending";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Napisz do sklepu Kadr – pytania o produkty, zamówienia, zwroty i reklamacje.",
  alternates: { canonical: "/kontakt" },
};

const ROWS: { label: string; value: string | null; pending: string; href?: (v: string) => string }[] = [
  { label: "E-mail", value: seller.email, pending: "adres e-mail", href: (v) => `mailto:${v}` },
  { label: "Telefon", value: seller.phone, pending: "numer telefonu", href: (v) => `tel:${v.replace(/\s/g, "")}` },
  { label: "Godziny kontaktu", value: seller.phoneHours, pending: "godziny" },
];

const COMPANY: { label: string; value: string | null; pending: string }[] = [
  { label: "Firma", value: seller.companyName, pending: "pełna nazwa firmy" },
  { label: "Adres", value: seller.address, pending: "adres siedziby" },
  { label: "NIP", value: seller.nip, pending: "NIP" },
  { label: "REGON", value: seller.regon, pending: "REGON" },
  { label: "Rejestr", value: seller.register, pending: "CEIDG albo KRS" },
];

export default function ContactPage() {
  return (
    <div className="wrap pb-24 pt-10 sm:pt-14 lg:pb-32 lg:pt-16">
      <header className="max-w-3xl">
        <h1 className="t-h1">Kontakt</h1>
        <p className="t-lead mt-5 text-muted">Masz pytanie o produkt, zamówienie albo zwrot? Napisz – odpowiemy e-mailem.</p>
      </header>

      <div className="mt-12 grid gap-16 border-t border-line pt-12 lg:mt-16 lg:grid-cols-12 lg:gap-12 lg:pt-16">
        <section aria-labelledby="formularz" className="lg:col-span-7">
          <h2 id="formularz" className="t-h3 mb-8">
            Formularz kontaktowy
          </h2>
          <ContactForm />
        </section>

        <aside aria-labelledby="dane" className="lg:col-span-4 lg:col-start-9">
          <h2 id="dane" className="t-h3">
            Dane kontaktowe
          </h2>
          <dl className="mt-6 text-[0.9375rem]">
            {ROWS.map((row) => (
              <div key={row.label} className="border-b border-line py-3.5">
                <dt className="text-muted">{row.label}</dt>
                <dd className="mt-1">
                  {row.value && row.href ? (
                    <a href={row.href(row.value)} className="link-underline">
                      {row.value}
                    </a>
                  ) : (
                    <OrPending value={row.value} label={row.pending} />
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <h2 className="t-h3 mt-12">Sprzedawca</h2>
          <dl className="mt-6 text-[0.9375rem]">
            {COMPANY.map((row) => (
              <div key={row.label} className="border-b border-line py-3.5">
                <dt className="text-muted">{row.label}</dt>
                <dd className="mt-1">
                  <OrPending value={row.value} label={row.pending} />
                </dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  );
}
