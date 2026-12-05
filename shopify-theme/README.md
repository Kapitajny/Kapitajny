# KLARVO – motyw Shopify (Premium Smart Home)

Motyw Shopify Online Store 2.0 dla sklepu z automatycznym robotem do mycia okien, zbudowany na oficjalnym motywie **Shopify Dawn 16.2.0**.

- Gotowa paczka: [`dist/klarvo-theme-1.0.0.zip`](dist/klarvo-theme-1.0.0.zip)
- Identyfikacja marki: [`brand/`](brand/) (logo SVG w wersji jasnej i ciemnej, favicon, [brand board](brand/brand-board.png), [zasady](brand/README.md))
- Podgląd: [`docs/`](docs/)

## Co zawiera motyw

Rdzeń Dawn pozostaje nienaruszony funkcjonalnie: natywny koszyk (szuflada), warianty, ceny, dostępność, wyszukiwarka, konta klientów i Shopify Checkout działają tak samo jak w Dawn.

**Nowe sekcje** (dostępne w Edytorze motywu na każdej stronie, z blokami i ustawieniami):

| Sekcja | Plik | Zastosowanie |
| --- | --- | --- |
| Hero KLARVO | `klarvo-hero` | Hasło, opis, cena z Shopify, przyciski „Poznaj urządzenie” / „Kup teraz”, duże zdjęcie |
| Prezentacja produktu | `klarvo-showcase` | Zdjęcie + opis + lista wyróżników |
| Zalety / lista cech | `klarvo-features` | Karty, kolumny lub lista; autorskie ikony lub numeracja |
| Sposób działania | `klarvo-steps` | Kroki 01–03 (opcjonalne zdjęcia) |
| Galeria zdjęć | `klarvo-gallery` | Siatka z podglądem pełnoekranowym (klawiatura, ←/→, Esc) |
| Specyfikacja techniczna | `klarvo-specs` | Wiersze parametrów; puste są ukryte; możliwe podłączenie metapól produktu |
| FAQ | `klarvo-faq` | Akordeon + dane strukturalne FAQPage (SEO) |
| Wezwanie do zakupu | `klarvo-cta` | Cena i natywny przycisk „Dodaj do koszyka” (otwiera szufladę koszyka) |
| Kontakt KLARVO | `klarvo-contact` | Natywny formularz kontaktowy Shopify + dane sprzedawcy |
| Dokument | `klarvo-legal` | Strony prawne: spis treści, rozdziały, dane sprzedawcy |
| Stopka KLARVO | `klarvo-footer` | Logo, menu, automatyczne linki do dokumentów, dane sprzedawcy, metody płatności |

Dodatkowo: blok **„Dostawa i zakup (KLARVO)”** na karcie produktu, wbudowane wektorowe logo w nagłówku i stopce, favicon, autorski zestaw ikon, ustawienia **Dane sprzedawcy**, **Dostawa – informacje** i **KLARVO – marka** w Ustawieniach motywu.

**Szablony JSON:** `index`, `product`, `collection`, `page.o-urzadzeniu`, `page.contact`, `page.regulamin`, `page.polityka-prywatnosci`, `page.polityka-cookies`, `page.dostawa-i-platnosci`, `page.zwroty-i-reklamacje`, `page.informacje-o-sprzedawcy`.

## Instalacja – krok po kroku

1. **Motyw** – Sklep internetowy → Motywy → Dodaj motyw → *Prześlij plik zip* → `dist/klarvo-theme-1.0.0.zip`. Najpierw sprawdź go w podglądzie, potem opublikuj.
2. **Format ceny** – Ustawienia → Sklep → Waluta (Zmień formatowanie waluty). Dla zapisu „1 099 zł” ustaw:
   - HTML z walutą / bez waluty: `{{amount_no_decimals_with_space_separator}} zł`
   - lub zostaw `{{amount_with_space_separator}} zł` – motyw domyślnie ukrywa końcówkę „,00” (Ustawienia motywu → Format waluty).
3. **Produkt** – dodaj ręcznie lub zaimportuj [`setup/produkt-import.csv`](setup/produkt-import.csv) (Produkty → Importuj). Produkt importuje się jako **wersja robocza** z ceną 1099,00 zł, bez ceny porównawczej. Dodaj zdjęcia, uzupełnij opis zgodnie ze specyfikacją dostawcy i opublikuj.
4. **Strony** – Sklep internetowy → Strony → Dodaj stronę. Utwórz strony o dokładnie takich **uchwytach** (URL) i przypisz szablon (pole *Szablon* po prawej):

   | Tytuł | Uchwyt | Szablon |
   | --- | --- | --- |
   | O urządzeniu | `o-urzadzeniu` | `page.o-urzadzeniu` |
   | Kontakt | `kontakt` | `page.contact` |
   | Regulamin sklepu | `regulamin` | `page.regulamin` |
   | Polityka prywatności | `polityka-prywatnosci` | `page.polityka-prywatnosci` |
   | Polityka cookies | `polityka-cookies` | `page.polityka-cookies` |
   | Dostawa i płatności | `dostawa-i-platnosci` | `page.dostawa-i-platnosci` |
   | Zwroty i reklamacje | `zwroty-i-reklamacje` | `page.zwroty-i-reklamacje` |
   | Informacje o sprzedawcy | `informacje-o-sprzedawcy` | `page.informacje-o-sprzedawcy` |

   Stopka automatycznie wyświetla linki do istniejących stron dokumentów.
5. **Menu główne** – Sklep internetowy → Nawigacja → *Main menu*: „Sklep” → Wszystkie produkty (`/collections/all`), „O urządzeniu” → strona, „Kontakt” → strona.
6. **Dane sprzedawcy** – Edytor motywu → Ustawienia motywu → *Dane sprzedawcy*. Puste pola są w sklepie ukryte; w edytorze widzisz podpowiedzi.
7. **E-mail formularza kontaktowego** – wiadomości z formularza Shopify trafiają na adres e-mail sklepu (Ustawienia → Sklep / Powiadomienia). Adres wyświetlany klientom ustawiasz w *Dane sprzedawcy*.
8. **Dostawa** – Ustawienia → Wysyłka i dostawa (stawki w kasie) oraz Ustawienia motywu → *Dostawa – informacje* (krótki tekst na karcie produktu).
9. **Cookies** – Ustawienia → Prywatność klientów: włącz baner zgód Shopify.

## Treści do uzupełnienia – zasady

Motyw **nie zawiera wymyślonych parametrów, funkcji, certyfikatów, gwarancji ani danych firmy**.

- Fragmenty w nawiasach kwadratowych `[Uzupełnij …]` to miejsca na dane od dostawcy – wyszukaj je w Edytorze motywu przed publikacją.
- Sekcja *Specyfikacja* ma przygotowane nazwy parametrów z pustymi wartościami. Wiersz pojawia się w sklepie dopiero po wpisaniu wartości. Do czasu uzupełnienia klient widzi komunikat „Szczegółowa specyfikacja techniczna jest w przygotowaniu…”.
- Pytania FAQ z odpowiedzią zawierającą „[Uzupełnij” są pomijane w danych strukturalnych.
- **Dokumenty prawne** to wyłącznie szkielety struktury ze wskazówkami. Nie są zweryfikowanymi dokumentami i nie należy ich publikować w tej postaci. Ostateczną treść przygotuj z prawnikiem i wklej w treść strony (Strony → edycja). Ustawienie *Źródło treści* („Treść strony, a gdy pusta – rozdziały”) automatycznie wyświetli wtedy właściwy dokument. Uwaga redakcyjna jest widoczna tylko w edytorze.
- Ceny przekreślone są domyślnie wyłączone (Ustawienia motywu → Format waluty). Jeśli kiedyś wprowadzisz realną obniżkę, pamiętaj o informacji o najniższej cenie z 30 dni (dyrektywa Omnibus).

## Zdjęcia

Do czasu wgrania własnych zdjęć sekcje używają kadrów z materiałów dostawcy (`assets/klarvo-*.webp`). Każde zdjęcie wymienisz w Edytorze motywu (pole *Zdjęcie*), a zdjęcia produktu – w panelu produktu.

Uwaga: zdjęcia dostawcy mają niską rozdzielczość, a na obudowie widnieje oznaczenie producenta. Dla efektu premium zalecana jest sesja produktowa (jasne tło, min. 2000 px). Przesłane zdjęcie aranżacyjne przedstawia inny model robota innej marki, dlatego celowo nie zostało użyte.

## Wydajność, SEO, dostępność

- Jeden dodatkowy arkusz `klarvo.css` (~30 KB) i skrypt `klarvo.js` (~4 KB, `defer`); zero zewnętrznych bibliotek.
- Obrazy responsywne (`srcset`, `sizes`, `loading="lazy"`), zdjęcie Hero ładowane priorytetowo (LCP).
- Jeden nagłówek H1 na stronie (logo na stronie głównej nie jest H1), dane strukturalne Organization (z logo), Product (Dawn) i FAQPage.
- Natywne elementy `<details>` i `<dialog>`, etykiety pól formularza, widoczny fokus, `prefers-reduced-motion`, kontrasty WCAG AA.

## Testy wykonane przed wydaniem

| Test | Wynik |
| --- | --- |
| Shopify Theme Check (`@shopify/theme-check-node`) | 0 błędów; ostrzeżenia identyczne jak w czystym Dawn 16.2.0 (27, wszystkie z plików Dawn) |
| Walidacja szablonów i grup sekcji względem schematów (`tools/validate_templates.py`) | OK – typy sekcji/bloków, id ustawień, wartości select/range, limity bloków |
| Poprawność JSON (config, locales, templates) | OK |
| Render sekcji KLARVO (liquidjs + atrapy obiektów Shopify), Chromium 1440 px i 390 px | Brak błędów konsoli, brak poziomego przewijania |
| Interakcje: galeria (otwórz / ← → / Esc, powrót fokusu), FAQ, pola wymagane formularza | OK |

Ograniczenia: koszyk, kasa, wysyłka formularza kontaktowego i nagłówek Dawn działają na serwerach Shopify i nie da się ich uruchomić lokalnie. Po przesłaniu motywu sprawdź na sklepie deweloperskim: dodanie do koszyka (karta produktu i sekcja CTA), szufladę koszyka, przejście do kasy, wysyłkę formularza kontaktowego i menu mobilne.

## Narzędzia deweloperskie

```bash
python3 brand/build_brand.py        # generuje logo SVG + snippet snippets/klarvo-logo.liquid
python3 tools/build_templates.py    # odtwarza początkowe szablony JSON
python3 tools/validate_templates.py # waliduje szablony względem schematów
tools/build-zip.sh                  # buduje dist/klarvo-theme-<wersja>.zip
```

Możesz też pracować z Shopify CLI: `shopify theme dev --store <twoj-sklep>` w katalogu `shopify-theme/`.

## Licencja

Motyw bazuje na Shopify Dawn (© Shopify Inc., licencja w `LICENSE.md` – pozwala na modyfikację motywów współpracujących z Shopify).
