import type { Metadata } from "next";
import Link from "next/link";
import { SHIPPING_OPTIONS } from "@/config/shipping";
import { formatPrice } from "@/lib/money";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { Pending } from "@/components/legal/Pending";

export const metadata: Metadata = {
  title: "Dostawa i płatności",
  description: "Sposoby i koszty dostawy oraz metody płatności w sklepie Kadr.",
  alternates: { canonical: "/dostawa" },
};

function deliveryTime(min?: number, max?: number) {
  if (!min || !max) return <Pending>czas dostawy</Pending>;
  return min === max ? `${min} dni robocze` : `${min}–${max} dni robocze`;
}

const sections: LegalSection[] = [
  {
    id: "obszar",
    title: "Gdzie wysyłamy",
    content: <p>Wysyłamy na terenie Polski.</p>,
  },
  {
    id: "sposoby",
    title: "Sposoby i koszty dostawy",
    content:
      SHIPPING_OPTIONS.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th scope="col">Sposób dostawy</th>
              <th scope="col">Koszt</th>
              <th scope="col">Czas dostawy</th>
            </tr>
          </thead>
          <tbody>
            {SHIPPING_OPTIONS.map((o) => (
              <tr key={o.id}>
                <td>{o.label}</td>
                <td className="tnum">{o.price === 0 ? "Bezpłatnie" : formatPrice(o.price)}</td>
                <td>{deliveryTime(o.minDays, o.maxDays)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>
          <Pending>przewoźnicy, koszty i czas dostawy – wpisz je w pliku src/config/shipping.ts, a tabela uzupełni się sama</Pending>
        </p>
      ),
  },
  {
    id: "realizacja",
    title: "Czas realizacji",
    content: (
      <p>
        Zamówienie przekazujemy do wysyłki w ciągu <Pending>liczba dni roboczych</Pending> od potwierdzenia płatności. Numer przesyłki wyślemy e-mailem.{" "}
        <Pending>potwierdź, że wysyłasz numer przesyłki</Pending>
      </p>
    ),
  },
  {
    id: "platnosci",
    title: "Metody płatności",
    content: (
      <>
        <p>
          Płacisz z góry na stronie operatora płatności Stripe. Dane karty podajesz bezpośrednio operatorowi – nie trafiają one do sklepu. Dostępne metody
          zobaczysz na stronie płatności. <Pending>lista metod włączonych w koncie Stripe, np. karta, BLIK, Przelewy24</Pending>
        </p>
        <p>Zamówienie realizujemy po potwierdzeniu płatności przez operatora.</p>
      </>
    ),
  },
  {
    id: "dokumenty",
    title: "Dokument sprzedaży",
    content: (
      <p>
        <Pending>paragon lub faktura – sposób wystawienia i dostarczenia</Pending>
      </p>
    ),
  },
  {
    id: "uszkodzenia",
    title: "Uszkodzona przesyłka",
    content: (
      <p>
        Jeśli paczka wygląda na uszkodzoną, warto spisać z kurierem protokół szkody – ułatwi to reklamację. Nie jest to jednak warunek jej przyjęcia. Szczegóły na
        stronie <Link href="/zwroty-i-reklamacje#reklamacje">Zwroty i reklamacje</Link>.
      </p>
    ),
  },
];

export default function DeliveryPage() {
  return <LegalPage title="Dostawa i płatności" path="/dostawa" intro={<p>Jak, kiedy i za ile wysyłamy zamówienia oraz jak za nie zapłacisz.</p>} sections={sections} />;
}
