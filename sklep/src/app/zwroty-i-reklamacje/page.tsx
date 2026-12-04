import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { Pending } from "@/components/legal/Pending";
import { ReturnAddress, SellerEmail } from "@/components/legal/SellerBlock";

export const metadata: Metadata = {
  title: "Zwroty i reklamacje",
  description: "Jak odstąpić od umowy w ciągu 14 dni i jak złożyć reklamację w sklepie Kadr. Wzór formularza odstąpienia od umowy.",
  alternates: { canonical: "/zwroty-i-reklamacje" },
};

const sections: LegalSection[] = [
  {
    id: "zwrot",
    title: "Zwrot w ciągu 14 dni",
    content: (
      <>
        <p>
          Jeśli kupujesz jako konsument (albo przedsiębiorca na prawach konsumenta), możesz odstąpić od umowy w ciągu 14 dni od otrzymania przesyłki – bez
          podawania przyczyny.
        </p>
        <h3>Krok po kroku</h3>
        <ol>
          <li>
            Wyślij oświadczenie o odstąpieniu od umowy na adres <SellerEmail />. Możesz użyć wzoru poniżej, ale nie musisz.
          </li>
          <li>
            Odeślij produkt w ciągu 14 dni od wysłania oświadczenia na adres: <ReturnAddress />.
          </li>
          <li>Zwrócimy pieniądze – razem z kosztem najtańszej oferowanej dostawy – w ciągu 14 dni od otrzymania oświadczenia, tą samą metodą płatności.</li>
        </ol>
        <h3>Koszty i stan produktu</h3>
        <p>
          Bezpośredni koszt odesłania produktu ponosi kupujący, <Pending>chyba że sklep pokrywa koszt zwrotu</Pending>. Produkt możesz sprawdzić tak, jak w
          sklepie stacjonarnym. Za zmniejszenie jego wartości wynikające z korzystania w szerszym zakresie odpowiada kupujący.
        </p>
        <p>Zwrot pieniędzy możemy wstrzymać do chwili otrzymania produktu albo dowodu jego odesłania – zależnie od tego, co nastąpi wcześniej.</p>
      </>
    ),
  },
  {
    id: "formularz",
    title: "Wzór formularza odstąpienia od umowy",
    content: (
      <>
        <p>Formularz należy wypełnić i odesłać tylko w przypadku chęci odstąpienia od umowy.</p>
        <div className="border border-line bg-[#fffefb] px-5 py-4">
          <p>
            Adresat: <Pending>nazwa firmy, adres i e-mail sprzedawcy</Pending>
          </p>
          <p>Ja/My(*) niniejszym informuję/informujemy(*) o moim/naszym odstąpieniu od umowy sprzedaży następujących rzeczy(*):</p>
          <p>………………………………………………</p>
          <p>Data zawarcia umowy(*)/odbioru(*): ………………</p>
          <p>Imię i nazwisko konsumenta(-ów): ………………</p>
          <p>Adres konsumenta(-ów): ………………</p>
          <p>Podpis konsumenta(-ów) (tylko jeżeli formularz jest przesyłany w wersji papierowej): ………………</p>
          <p>Data: ………………</p>
          <p className="!mb-0 text-sm text-muted">(*) Niepotrzebne skreślić.</p>
        </div>
      </>
    ),
  },
  {
    id: "reklamacje",
    title: "Reklamacje",
    content: (
      <>
        <p>
          Jeśli produkt jest niezgodny z umową (np. jest uszkodzony albo nie działa tak, jak powinien), możesz złożyć reklamację. Sprzedawca odpowiada za brak
          zgodności z umową ujawniony w ciągu dwóch lat od dostarczenia produktu.
        </p>
        <h3>Jak złożyć reklamację</h3>
        <p>
          Napisz na adres <SellerEmail /> albo wyślij list na adres <ReturnAddress />. Ułatwisz nam sprawę, jeśli podasz:
        </p>
        <ul>
          <li>numer zamówienia (np. KD-XXXXXX) i swoje dane kontaktowe,</li>
          <li>opis problemu i datę jego zauważenia,</li>
          <li>oczekiwane rozwiązanie: naprawę, wymianę, obniżenie ceny albo odstąpienie od umowy,</li>
          <li>zdjęcia, jeśli mogą pomóc w ocenie.</li>
        </ul>
        <p>Odpowiemy w ciągu 14 dni. Jeśli reklamacja wymaga dostarczenia produktu, przekażemy instrukcję – koszt odesłania reklamowanego produktu pokrywa sprzedawca.</p>
        <h3>Gwarancja producenta</h3>
        <p>
          <Pending>czy produkty są objęte gwarancją producenta, na jaki okres i jak z niej skorzystać</Pending>. Gwarancja nie ogranicza uprawnień wynikających z
          odpowiedzialności sprzedawcy za zgodność produktu z umową.
        </p>
      </>
    ),
  },
  {
    id: "pomoc",
    title: "Pomoc",
    content: (
      <p>
        Masz pytanie przed zwrotem lub reklamacją? <Link href="/kontakt">Napisz do nas</Link>. Pełne zasady opisuje <Link href="/regulamin">regulamin sklepu</Link>.
      </p>
    ),
  },
];

export default function ReturnsPage() {
  return (
    <LegalPage
      title="Zwroty i reklamacje"
      path="/zwroty-i-reklamacje"
      intro={<p>Jak zwrócić produkt w ciągu 14 dni i jak złożyć reklamację.</p>}
      sections={sections}
    />
  );
}
