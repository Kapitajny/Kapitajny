import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { Pending } from "@/components/legal/Pending";
import { SellerBlock, SellerEmail } from "@/components/legal/SellerBlock";

export const metadata: Metadata = {
  title: "Polityka prywatności",
  description: "Jakie dane osobowe przetwarza sklep Kadr, w jakim celu, komu je przekazuje i jakie prawa Ci przysługują.",
  alternates: { canonical: "/polityka-prywatnosci" },
};

const sections: LegalSection[] = [
  {
    id: "administrator",
    title: "Administrator danych",
    content: (
      <>
        <p>Administratorem Twoich danych osobowych jest sprzedawca:</p>
        <SellerBlock />
        <p>
          W sprawach dotyczących danych osobowych napisz na adres <SellerEmail />.
        </p>
      </>
    ),
  },
  {
    id: "zakres",
    title: "Jakie dane przetwarzamy",
    content: (
      <ul>
        <li>
          <strong>Zamówienie:</strong> imię i nazwisko, adres e-mail, numer telefonu, adres dostawy, treść zamówienia i status płatności. Dane te podajesz na
          stronie płatności Stripe, a sklep otrzymuje je po opłaceniu zamówienia.
        </li>
        <li>
          <strong>Formularz kontaktowy:</strong> imię, adres e-mail i treść wiadomości.
        </li>
        <li>
          <strong>Dane techniczne:</strong> adres IP i podstawowe informacje o żądaniach do serwera, zapisywane w dziennikach serwera w celu zapewnienia
          bezpieczeństwa. <Pending>okres przechowywania dzienników</Pending>
        </li>
      </ul>
    ),
  },
  {
    id: "cele",
    title: "Cele i podstawy prawne",
    content: (
      <table>
        <thead>
          <tr>
            <th scope="col">Cel</th>
            <th scope="col">Podstawa prawna (RODO)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Zawarcie i wykonanie umowy sprzedaży, dostawa</td>
            <td>art. 6 ust. 1 lit. b</td>
          </tr>
          <tr>
            <td>Obowiązki podatkowe i rachunkowe, obsługa reklamacji i zwrotów</td>
            <td>art. 6 ust. 1 lit. c</td>
          </tr>
          <tr>
            <td>Odpowiedź na wiadomość z formularza kontaktowego</td>
            <td>art. 6 ust. 1 lit. f (prawnie uzasadniony interes – komunikacja z klientami)</td>
          </tr>
          <tr>
            <td>Ustalenie, dochodzenie i obrona roszczeń, bezpieczeństwo sklepu</td>
            <td>art. 6 ust. 1 lit. f</td>
          </tr>
        </tbody>
      </table>
    ),
  },
  {
    id: "odbiorcy",
    title: "Komu przekazujemy dane",
    content: (
      <>
        <p>Dane przekazujemy wyłącznie w zakresie potrzebnym do realizacji powyższych celów:</p>
        <ul>
          <li>operatorowi płatności Stripe – obsługa płatności,</li>
          <li>
            firmie kurierskiej – dostawa: <Pending>nazwa przewoźnika</Pending>,
          </li>
          <li>
            dostawcy hostingu sklepu: <Pending>nazwa dostawcy</Pending>,
          </li>
          <li>
            dostawcy usługi odbierającej wiadomości z formularza: <Pending>nazwa dostawcy</Pending>,
          </li>
          <li>
            biuru rachunkowemu: <Pending>jeśli dotyczy</Pending>.
          </li>
        </ul>
        <p>
          <Pending>informacja o przekazywaniu danych poza Europejski Obszar Gospodarczy i zastosowanych zabezpieczeniach – do zweryfikowania u dostawców</Pending>
        </p>
      </>
    ),
  },
  {
    id: "okres",
    title: "Jak długo przechowujemy dane",
    content: (
      <ul>
        <li>Dane zamówień – przez okres wymagany przepisami podatkowymi i rachunkowymi oraz do upływu terminów przedawnienia roszczeń.</li>
        <li>
          Wiadomości z formularza – <Pending>okres przechowywania</Pending>.
        </li>
      </ul>
    ),
  },
  {
    id: "prawa",
    title: "Twoje prawa",
    content: (
      <>
        <p>
          Masz prawo dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia danych oraz wniesienia sprzeciwu wobec
          przetwarzania opartego na prawnie uzasadnionym interesie.
        </p>
        <p>Masz też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).</p>
        <p>Podanie danych jest dobrowolne, ale bez nich nie zrealizujemy zamówienia ani nie odpowiemy na wiadomość.</p>
      </>
    ),
  },
  {
    id: "pamiec-przegladarki",
    title: "Pliki cookies i pamięć przeglądarki",
    content: (
      <>
        <p>
          Sklep nie używa narzędzi analitycznych ani reklamowych. Zawartość koszyka zapisujemy w pamięci Twojej przeglądarki (localStorage), a identyfikator
          bieżącej próby płatności – w pamięci sesji (sessionStorage). Dane te nie są wysyłane do żadnych podmiotów trzecich i możesz je usunąć w ustawieniach
          przeglądarki.
        </p>
        <p>Strona płatności Stripe działa w domenie operatora i stosuje własne pliki cookies, opisane w polityce prywatności Stripe.</p>
        <p>
          <Pending>zaktualizuj ten punkt, jeśli dodasz analitykę, piksele reklamowe lub inne narzędzia zewnętrzne</Pending>
        </p>
      </>
    ),
  },
  {
    id: "zmiany",
    title: "Zmiany polityki",
    content: (
      <p>
        O istotnych zmianach poinformujemy na tej stronie. Wersja obowiązuje od <Pending>data</Pending>. Zobacz też <Link href="/regulamin">regulamin sklepu</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Polityka prywatności"
      path="/polityka-prywatnosci"
      intro={<p>Jakie dane przetwarzamy, po co i jakie masz prawa.</p>}
      sections={sections}
    />
  );
}
