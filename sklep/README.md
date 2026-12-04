# Kadr – sklep z okularami AI i rzutnikiem wideo

Sklep internetowy z dwoma produktami:

| Produkt       | Cena regularna | Cena promocyjna | Obniżka |
| ------------- | -------------: | --------------: | ------: |
| Okulary AI    |         399 zł |          349 zł |  −50 zł |
| Rzutnik wideo |         299 zł |          249 zł |  −50 zł |

Strony: strona główna, sklep, karty produktów, koszyk, kontakt, regulamin, polityka prywatności, zwroty
i reklamacje, dostawa i płatności, potwierdzenie i anulowanie zamówienia, strona 404.

> **Przed startem sprzedaży trzeba uzupełnić dane.** Dane sprzedawcy, specyfikacje techniczne, zawartość
> zestawów, opcje dostawy i fragmenty dokumentów prawnych są oznaczone na stronie ramką „do uzupełnienia”.
> Nic z tych danych nie zostało wymyślone. Dokumenty prawne są **wersjami roboczymi** i przed publikacją
> powinien je sprawdzić prawnik.

## Stack

- **Next.js 16.5** (App Router, Turbopack), **React 19**, **TypeScript**
- **Tailwind CSS 4**: tokeny kolorów i typografii są w `src/app/globals.css`
- **Stripe Checkout**: płatność, adres dostawy i telefon klienta. Zamówienie zostaje oznaczone jako
  opłacone wyłącznie przez podpisany webhook Stripe.
- **SQLite** wbudowany w Node.js (`node:sqlite`): zamówienia
- **Vitest**: testy cen, koszyka, walidacji, płatności i webhooka

Wymagany **Node.js 22.13+**.

## Uruchomienie bez terminala

1. Zainstaluj **Node.js LTS** ze strony https://nodejs.org (jednorazowo).
2. W folderze `sklep` kliknij dwukrotnie:
   - **Windows:** `URUCHOM-WINDOWS.bat`
   - **Mac:** `URUCHOM-MAC.command` (za pierwszym razem: prawy przycisk → **Otwórz** → **Otwórz**)
3. Sklep otworzy się pod adresem http://localhost:3001 (port 3001, więc nie koliduje ze stroną kawiarni
   z folderu nadrzędnego).

## Uruchomienie w terminalu

```bash
cd sklep
npm install
cp .env.example .env.local   # uzupełnij według opisu w pliku
npm run dev                  # http://localhost:3000
```

Inne polecenia:

```bash
npm run build && npm start   # wersja produkcyjna
npm run lint                 # ESLint
npm run typecheck            # TypeScript
npm test                     # testy jednostkowe (Vitest)
```

## Co uzupełnić przed startem

### 1. Dane sprzedawcy: `src/config/site.ts`

W obiekcie `seller` wpisz: nazwę firmy, adres, NIP, REGON, rejestr (CEIDG/KRS), e-mail, telefon
z godzinami pracy oraz adres zwrotów. Dane pojawią się automatycznie w stopce, na stronie kontaktu
i we wszystkich dokumentach. Puste pola (`null`) pokazują się na stronie jako „do uzupełnienia”.

### 2. Produkty: `src/data/products.ts`

- **Ceny** podane są w groszach (`34900` = 349 zł). `regularPrice` to cena przed obniżką.
- **`lowestPrice30Days`**: najniższa cena z 30 dni przed obniżką (dyrektywa Omnibus). Obecnie ustawiona
  na cenę regularną. Sprawdź, czy to prawda dla Twojej historii cen.
- **`specs`**: specyfikacja techniczna. Każdy parametr ma `value: null`. Wpisz wartości z karty
  producenta. Niepotrzebne wiersze usuń, brakujące dodaj.
- **`inTheBox`**: zawartość zestawu (wartość `null` = do uzupełnienia).
- **`description`**: akapity opisu. Akapit z wartością `null` pokazuje miejsce na dane od producenta.

### 3. Zdjęcia: `public/images/products/`

- `okulary-ai.webp` i `rzutnik-wideo.webp` to zdjęcia dostarczone przez właściciela sklepu, z usuniętym tłem.
- **Potwierdź prawa do zdjęć.** Jeśli pochodzą z aukcji lub od dostawcy, upewnij się, że możesz ich użyć.
- **Podmień je na wyższą rozdzielczość.** Obecne pliki mają ok. 500–950 px szerokości. Na ekranach Retina
  i przy powiększeniach w galerii lepsze będą zdjęcia od 1600 px, najlepiej na przezroczystym albo
  jednolitym jasnym tle.
- Galeria produktu pokazuje zdjęcie główne i dwa kadry-zbliżenia tego samego pliku (`zoom` w
  `products.ts`). Gdy będziesz mieć więcej zdjęć, zastąp zbliżenia osobnymi plikami.

### 4. Dostawa: `src/config/shipping.ts`

Dodaj co najmniej jedną opcję dostawy (przykład jest w komentarzu w pliku). **Dopóki lista jest pusta,
przycisk płatności jest wyłączony**, a koszyk informuje o tym klienta. Tabela na stronie „Dostawa
i płatności” wypełni się sama.

### 5. Płatności Stripe

1. Załóż konto na https://stripe.com i włącz metody płatności (np. karta, BLIK, Przelewy24).
2. W `.env.local` (albo w panelu hostingu) ustaw `STRIPE_SECRET_KEY`. Najpierw użyj klucza testowego
   `sk_test_…`: koszyk pokaże wtedy informację o trybie testowym.
3. Dodaj webhook w Stripe Dashboard → Developers → Webhooks:
   - adres: `https://twoja-domena.pl/api/stripe/webhook`
   - zdarzenia: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
     `checkout.session.async_payment_failed`, `checkout.session.expired`
   - sekret `whsec_…` wpisz w `STRIPE_WEBHOOK_SECRET`.
4. Lokalnie webhook przekierujesz poleceniem
   `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

Ceny zawsze liczy serwer na podstawie `products.ts`. Ceny wysłane z przeglądarki są ignorowane.
Webhook sprawdza też, czy kwota zapłacona w Stripe zgadza się z zamówieniem.

### 6. Formularz kontaktowy

Ustaw `CONTACT_WEBHOOK_URL`, czyli adres, który odbierze wiadomość jako JSON
(`{ name, email, message, source, sentAt }`). Może to być np. scenariusz Make/Zapier wysyłający
e-mail, helpdesk albo własny endpoint. Opcjonalny `CONTACT_WEBHOOK_SECRET` trafia do nagłówka
`Authorization: Bearer …`. **Bez tego formularz nie udaje wysyłki.** Klient zobaczy komunikat, że
wiadomość nie została wysłana.

### 7. Dokumenty prawne

Regulamin, polityka prywatności, zwroty i reklamacje oraz dostawa to szkice z oznaczonymi miejscami
do uzupełnienia, nie gotowe, zweryfikowane dokumenty. Pliki są w `src/app/regulamin`,
`src/app/polityka-prywatnosci`, `src/app/zwroty-i-reklamacje` i `src/app/dostawa`. Po uzupełnieniu
usuń w `src/components/legal/LegalPage.tsx` notkę o wersji roboczej.

### 8. Publikacja

- Ustaw `NEXT_PUBLIC_SITE_URL` na docelowy adres (wymagany w produkcji).
- `ORDERS_DB_PATH` wskaż na trwały dysk. Na hostingach bez trwałego systemu plików (np. Vercel)
  zamówienia trzeba przenieść do zewnętrznej bazy.
- `NEXT_PUBLIC_ALLOW_INDEXING=true` ustaw dopiero po uzupełnieniu danych. Do tego czasu strona ma
  `noindex`, a `robots.txt` blokuje roboty.

## Lista kontrolna przed startem

- [ ] Dane sprzedawcy w `src/config/site.ts`
- [ ] Specyfikacje, zawartość zestawów i opisy w `src/data/products.ts`
- [ ] Najniższa cena z 30 dni (`lowestPrice30Days`) zgodna z historią cen
- [ ] Zdjęcia w wysokiej rozdzielczości, z potwierdzonymi prawami
- [ ] Opcje dostawy w `src/config/shipping.ts`
- [ ] Klucze Stripe (najpierw testowe, potem `sk_live_…`) i webhook
- [ ] `CONTACT_WEBHOOK_URL` dla formularza kontaktowego
- [ ] Dokumenty prawne sprawdzone przez prawnika, notka o wersji roboczej usunięta
- [ ] `NEXT_PUBLIC_SITE_URL` i `NEXT_PUBLIC_ALLOW_INDEXING=true`
- [ ] Zamówienie testowe od początku do końca (koszyk → Stripe → webhook → strona potwierdzenia)

## Marka

Nazwa **Kadr**. Symbol to pionowy pas (oprawka, ekran) i wachlarz światła (wiązka projektora).

Pliki w `public/brand/` (SVG, ostre na każdym ekranie):

| Plik                                   | Zastosowanie         |
| -------------------------------------- | -------------------- |
| `kadr-logo-poziome.svg`                | logo poziome         |
| `kadr-logo-pionowe.svg`                | logo pionowe         |
| `kadr-symbol.svg`                      | sam symbol           |
| `*-ciemne-tlo.svg`                     | wersje na ciemne tło |

Favicon: `src/app/icon.svg`, ikona Apple: `src/app/apple-icon.png`, obraz do udostępnień:
`src/app/opengraph-image.png`. W kodzie logo jest komponentem `src/components/brand/Logo.tsx`.

Kolory: tło `#F8F7F3`, tło dodatkowe `#EEECE5`, tekst `#252525`, akcent `#718B76`, ciemne elementy
`#202522`. Tekst pomocniczy `#777777` jest używany tylko w dużych rozmiarach. Przy małym tekście
stosowany jest `#666666`, żeby zachować kontrast WCAG AA.

## Struktura

```
src/
  app/                 strony i API (checkout, webhook Stripe, kontakt, status zamówienia)
  components/          brand, layout, product, cart, checkout, home, contact, legal, ui
  config/              site.ts (dane sklepu i sprzedawcy), shipping.ts (dostawa)
  data/products.ts     katalog: ceny, opisy, specyfikacje, zdjęcia
  lib/                 ceny, koszyk, walidacja; lib/server – Stripe, zamówienia, baza
public/brand/          logo SVG
public/images/         zdjęcia produktów
tests/                 testy jednostkowe
```
