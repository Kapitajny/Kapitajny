import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { Pending } from "@/components/legal/Pending";
import { ReturnAddress, SellerBlock, SellerEmail } from "@/components/legal/SellerBlock";

export const metadata: Metadata = {
  title: "Regulamin sklepu",
  description: "Regulamin sklepu internetowego Kadr – zasady składania zamówień, płatności, dostawy, odstąpienia od umowy i reklamacji.",
  alternates: { canonical: "/regulamin" },
};

const sections: LegalSection[] = [
  {
    id: "postanowienia-ogolne",
    title: "Postanowienia ogólne",
    content: (
      <>
        <p>Regulamin określa zasady korzystania ze sklepu internetowego Kadr oraz zawierania umów sprzedaży na odległość za jego pośrednictwem.</p>
        <p>Sprzedawcą i usługodawcą jest:</p>
        <SellerBlock />
        <p>
          Regulamin jest udostępniany nieodpłatnie na stronie sklepu w formie, która umożliwia jego pobranie, utrwalenie i wydrukowanie.
        </p>
      </>
    ),
  },
  {
    id: "definicje",
    title: "Definicje",
    content: (
      <ul>
        <li>
          <strong>Klient</strong> – osoba fizyczna, osoba prawna lub jednostka organizacyjna, która składa zamówienie w sklepie.
        </li>
        <li>
          <strong>Konsument</strong> – osoba fizyczna dokonująca ze sprzedawcą czynności prawnej niezwiązanej bezpośrednio z jej działalnością gospodarczą lub
          zawodową.
        </li>
        <li>
          <strong>Przedsiębiorca na prawach konsumenta</strong> – osoba fizyczna zawierająca umowę bezpośrednio związaną z jej działalnością gospodarczą, gdy z
          treści umowy wynika, że nie ma ona dla niej charakteru zawodowego (w szczególności w świetle przedmiotu działalności udostępnionego w CEIDG).
        </li>
        <li>
          <strong>Produkt</strong> – rzecz ruchoma oferowana w sklepie: okulary AI albo rzutnik wideo.
        </li>
        <li>
          <strong>Operator płatności</strong> – Stripe, za pośrednictwem którego klient dokonuje płatności.
        </li>
      </ul>
    ),
  },
  {
    id: "wymagania-techniczne",
    title: "Wymagania techniczne",
    content: (
      <>
        <p>Do korzystania ze sklepu potrzebne są: urządzenie z dostępem do internetu, aktualna przeglądarka internetowa z włączoną obsługą JavaScript oraz aktywny adres e-mail.</p>
        <p>Zakazane jest dostarczanie przez klienta treści o charakterze bezprawnym.</p>
      </>
    ),
  },
  {
    id: "zamowienia",
    title: "Składanie zamówień",
    content: (
      <ol>
        <li>Klient dodaje produkty do koszyka, wybiera ich ilość i akceptuje regulamin.</li>
        <li>Po kliknięciu „Przejdź do płatności” klient zostaje przekierowany na stronę operatora płatności, gdzie podaje adres e-mail, adres dostawy, numer telefonu i wybiera sposób dostawy.</li>
        <li>Przed zapłatą klient widzi łączną cenę produktów wraz z kosztem dostawy. Kliknięcie przycisku zapłaty oznacza złożenie zamówienia z obowiązkiem zapłaty.</li>
        <li>Umowa sprzedaży zostaje zawarta z chwilą potwierdzenia płatności przez operatora płatności. Potwierdzenie zamówienia wraz z treścią umowy sprzedawca przesyła na adres e-mail klienta.</li>
        <li>
          Jedno zamówienie może obejmować do 5 sztuk każdego produktu. <Pending>inne ograniczenia, jeśli dotyczy</Pending>
        </li>
      </ol>
    ),
  },
  {
    id: "ceny-i-platnosci",
    title: "Ceny i płatności",
    content: (
      <>
        <p>
          Ceny produktów są podawane w złotych polskich. <Pending>czy ceny zawierają podatek VAT – zależnie od statusu sprzedawcy</Pending>
        </p>
        <p>
          Przy produktach objętych obniżką sklep podaje także najniższą cenę z okresu 30 dni przed wprowadzeniem obniżki.
        </p>
        <p>
          Koszt dostawy jest wskazywany przed złożeniem zamówienia, zgodnie z{" "}
          <Link href="/dostawa">zasadami dostawy</Link>.
        </p>
        <p>
          Płatność następuje z góry, za pośrednictwem operatora płatności Stripe. Dostępne metody płatności są wyświetlane na stronie płatności.{" "}
          <Pending>lista metod płatności włączonych w koncie Stripe</Pending>
        </p>
        <p>
          <Pending>zasady wystawiania paragonów i faktur</Pending>
        </p>
      </>
    ),
  },
  {
    id: "dostawa",
    title: "Dostawa",
    content: (
      <>
        <p>
          Sklep dostarcza produkty na terenie Polski. Sposoby, koszty i terminy dostawy opisuje strona <Link href="/dostawa">Dostawa i płatności</Link>.
        </p>
        <p>
          Termin realizacji zamówienia: <Pending>liczba dni roboczych od potwierdzenia płatności</Pending>.
        </p>
      </>
    ),
  },
  {
    id: "odstapienie",
    title: "Prawo odstąpienia od umowy",
    content: (
      <>
        <p>
          Konsument oraz przedsiębiorca na prawach konsumenta może odstąpić od umowy zawartej na odległość w terminie 14 dni bez podawania przyczyny. Termin
          biegnie od dnia objęcia produktu w posiadanie przez klienta lub wskazaną przez niego osobę inną niż przewoźnik.
        </p>
        <p>
          Aby odstąpić od umowy, wystarczy przed upływem terminu wysłać oświadczenie, np. na adres e-mail <SellerEmail />. Można skorzystać z wzoru formularza
          dostępnego na stronie <Link href="/zwroty-i-reklamacje#formularz">Zwroty i reklamacje</Link>.
        </p>
        <p>
          Sprzedawca zwraca wszystkie otrzymane płatności, w tym koszt najtańszego zwykłego sposobu dostawy oferowanego w sklepie, w ciągu 14 dni od otrzymania
          oświadczenia, przy użyciu takiego samego sposobu płatności, jakiego użył klient. Sprzedawca może wstrzymać się ze zwrotem do chwili otrzymania produktu
          lub dowodu jego odesłania.
        </p>
        <p>
          Klient odsyła produkt na adres <ReturnAddress /> w terminie 14 dni od odstąpienia od umowy i ponosi bezpośredni koszt jego zwrotu,{" "}
          <Pending>chyba że sprzedawca zdecyduje się pokrywać koszt zwrotu</Pending>. Klient odpowiada za zmniejszenie wartości produktu wynikające z
          korzystania z niego w sposób wykraczający poza konieczny do stwierdzenia jego charakteru, cech i funkcjonowania.
        </p>
      </>
    ),
  },
  {
    id: "reklamacje",
    title: "Reklamacje i odpowiedzialność za zgodność z umową",
    content: (
      <>
        <p>
          Sprzedawca odpowiada wobec konsumenta za brak zgodności produktu z umową istniejący w chwili jego dostarczenia i ujawniony w ciągu dwóch lat od tej
          chwili, na zasadach określonych w ustawie o prawach konsumenta.
        </p>
        <p>
          Reklamację można złożyć e-mailem na adres <SellerEmail /> albo pisemnie na adres <ReturnAddress />. Szczegóły i wskazówki, co warto w niej opisać,
          znajdują się na stronie <Link href="/zwroty-i-reklamacje#reklamacje">Zwroty i reklamacje</Link>.
        </p>
        <p>Sprzedawca odpowiada na reklamację w terminie 14 dni od jej otrzymania.</p>
        <p>
          <Pending>informacja o gwarancji producenta, jeśli jest udzielana – gwarant, okres i sposób skorzystania</Pending>
        </p>
      </>
    ),
  },
  {
    id: "spory",
    title: "Pozasądowe rozwiązywanie sporów",
    content: (
      <p>
        Konsument może skorzystać z pozasądowych sposobów rozpatrywania reklamacji i dochodzenia roszczeń, m.in. z pomocy miejskiego lub powiatowego rzecznika
        konsumentów, organizacji konsumenckich oraz stałych polubownych sądów konsumenckich przy wojewódzkich inspektoratach Inspekcji Handlowej.{" "}
        <Pending>stanowisko sprzedawcy wobec pozasądowego rozwiązywania sporów</Pending>
      </p>
    ),
  },
  {
    id: "dane-osobowe",
    title: "Dane osobowe",
    content: (
      <p>
        Zasady przetwarzania danych osobowych opisuje <Link href="/polityka-prywatnosci">Polityka prywatności</Link>.
      </p>
    ),
  },
  {
    id: "postanowienia-koncowe",
    title: "Postanowienia końcowe",
    content: (
      <>
        <p>
          W sprawach nieuregulowanych regulaminem stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego i ustawy o prawach konsumenta.
          Regulamin nie ogranicza praw konsumenta wynikających z bezwzględnie obowiązujących przepisów.
        </p>
        <p>
          Zmiany regulaminu nie dotyczą zamówień złożonych przed ich wejściem w życie. Regulamin obowiązuje od <Pending>data</Pending>.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return <LegalPage title="Regulamin sklepu" path="/regulamin" intro={<p>Zasady zakupów w sklepie Kadr.</p>} sections={sections} />;
}
