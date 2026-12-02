# PURRIVO – motyw Shopify

Motyw Online Store 2.0 dla sklepu z jednym produktem: **PURRIVO Smart Ball**.
Smart play. Happy cats.

- Liquid, sekcje i bloki edytowalne w **Dostosuj motyw**, szablony JSON, grupy sekcji nagłówka i stopki.
- Koszyk na **Shopify Cart AJAX API** + **Section Rendering API** (ceny i sumy zawsze liczy Shopify, nie JavaScript).
- Płatność wyłącznie przez **Shopify Checkout** – motyw nie przetwarza płatności i nie zawiera kluczy API.
- Bez zewnętrznych bibliotek JS i CSS. Własny font (Bricolage Grotesque, OFL) hostowany w motywie.

## Struktura

```
purrivo/
├── theme/                  ← to wgrywasz do Shopify
│   ├── assets/             base.css, theme.js, font, zdjęcia zastępcze (AVIF+WebP 1x/2x), favicon, obraz OG
│   ├── config/             settings_schema.json, settings_data.json
│   ├── layout/             theme.liquid, password.liquid
│   ├── locales/            pl.json, en.default.json
│   ├── sections/           26 sekcji + header-group.json, footer-group.json
│   ├── snippets/           13 fragmentów (cena, koszyk, obrazy, ikony, meta tagi…)
│   └── templates/          index, product, page.about-ball, page.contact, cart, collection, search, 404, blog…
├── docs/
│   ├── DESIGN-SYSTEM.md    kolory, typografia, siatka, ruch, kontrasty
│   ├── PRODUCT-CONTENT.md  co wpisać w produkcie + lista twierdzeń do potwierdzenia
│   ├── legal/              szablony: regulamin, prywatność, zwroty i reklamacje, dostawa, dane sprzedawcy
│   ├── product-images/     zdjęcia JPG gotowe do wgrania do produktu
│   ├── source-images/      oryginały dostarczonych zdjęć (wejście dla build_images.py)
│   └── FONT-LICENSE-OFL.txt
└── dev/                    narzędzia – NIE wgrywaj do Shopify
    ├── server/             lokalny podgląd (LiquidJS + atrapa danych sklepu i koszyka)
    ├── tests/              testy Playwright
    └── scripts/            Theme Check, Lighthouse, pakowanie ZIP, budowanie zdjęć/fontu/OG
```

## Podgląd lokalny (bez konta Shopify)

Wymagany Node.js 20+.

```bash
cd purrivo/dev
npm install
npm run preview          # http://localhost:9292
```

Podgląd renderuje prawdziwe pliki Liquid motywu na przykładowych danych (`dev/server/mock-data.mjs`):
produkt, koszyk, strony, menu, zasady sklepu z `docs/legal`. Przejście do kasy kończy się stroną
symulacji `/checkout` – **w prawdziwym sklepie w tym miejscu otwiera się Shopify Checkout**.

Przełączniki w adresie URL (tylko podgląd):
`?__design_mode=1` (podpowiedzi edytora), `?__payments=none` (brak aktywnych płatności),
`?__payments_confirmed=blik` (ręcznie potwierdzona metoda), `?__cart=page` (koszyk jako strona).

Podgląd nie zastępuje Shopify – patrz „Ograniczenia” niżej. Do testów na prawdziwych danych użyj
`shopify theme dev`.

## Kontrola jakości

```bash
cd purrivo/dev
npm run theme-check      # oficjalny Shopify Theme Check (@shopify/theme-check-node)
npx playwright install chromium   # jednorazowo, jeśli nie masz przeglądarki Playwright
npm test                 # 24 scenariusze × (desktop 1440 px + Pixel 7)
npm run preview &        # Lighthouse potrzebuje działającego podglądu
npm i -g lighthouse && npm run lighthouse   # raporty HTML w dev/lighthouse/
```

### Wyniki (2 grudnia 2026)

**Theme Check:** 0 błędów, 0 ostrzeżeń.

**Playwright:** 47/47 zaliczonych (1 pominięty – test tylko dla mobile w projekcie desktop).
Sprawdzane: strona główna, nawigacja (menu desktop i szuflada mobile, kotwice), karta produktu i galeria,
dodanie do koszyka, wybór ilości, zmiana ilości i przeliczenie sum, przekroczenie stanu magazynowego,
usuwanie i pusty koszyk, przejście do kasy (szuflada i strona `/cart`), warianty (cena, URL, wyprzedany wariant),
brak poziomego przewijania przy 360/390/430/768/1024/1440/1920 px, cele dotykowe ≥ 44 px,
wczytanie wszystkich obrazów i atrybuty ALT, lazy loading, brak błędów JS i HTTP, Escape i fokus w szufladzie,
pasek zakupu, logotypy płatności tylko dla aktywnych metod, meta/OG/JSON-LD, linki do dokumentów prawnych,
podpowiedzi edytora widoczne tylko w trybie edycji.

**Lighthouse 13.6 (podgląd lokalny):**

| Strona | Wydajność | Dostępność | Dobre praktyki | SEO |
|---|---|---|---|---|
| Główna – mobile / desktop | 99 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| Produkt – mobile / desktop | 97 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| O piłce – mobile / desktop | 99 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| Koszyk – mobile / desktop | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |

Wyniki w Shopify będą nieco niższe: Shopify dokłada własne skrypty (`content_for_header`: analityka,
przyciski płatności, ewentualne aplikacje). Po instalacji zmierz ponownie w PageSpeed Insights.

## Wgranie motywu do Shopify

**Opcja A – plik ZIP (najprościej):**

```bash
cd purrivo/dev && npm run package     # → purrivo/dist/purrivo-theme-1.0.0.zip
```

Shopify Admin → **Sklep internetowy → Motywy → Dodaj motyw → Prześlij plik ZIP**.
Motyw trafia do biblioteki jako nieopublikowany – możesz go oglądać i edytować bez wpływu na sklep.

**Opcja B – Shopify CLI** (wymaga zalogowania do sklepu):

```bash
npm i -g @shopify/cli
shopify theme dev  --path purrivo/theme --store TWOJ-SKLEP.myshopify.com   # podgląd na żywo
shopify theme push --path purrivo/theme --store TWOJ-SKLEP.myshopify.com --unpublished
```

Publikację (`Opublikuj`) wykonujesz sam, gdy sklep będzie gotowy.

## Konfiguracja, którą musisz wykonać

1. **Produkt** – utwórz „PURRIVO Smart Ball” (handle `purrivo-smart-ball`), cena, SKU, stan magazynowy,
   zdjęcia z `docs/product-images/` z opisami ALT. Szczegóły: `docs/PRODUCT-CONTENT.md`.
2. **Dostosuj motyw → Ustawienia motywu → Sklep** – wybierz produkt główny (przyciski „Kup teraz”).
3. **Specyfikacja i GPSR** – sekcja „Szczegóły produktu”: wymiary, materiał, akumulator, producent,
   podmiot odpowiedzialny w UE, ostrzeżenia. Puste wiersze są ukryte dla klientów.
4. **Najniższa cena z 30 dni** – definicja metapola `custom.lowest_price_30d` (liczba dziesiętna).
5. **Strony** (Sklep internetowy → Strony):
   „O piłce” – uchwyt `o-pilce`, szablon `page.about-ball`; „Kontakt” – uchwyt `kontakt`, szablon `page.contact`.
6. **Nawigacja** – menu `main-menu`: Sklep → produkt, O piłce → `/pages/o-pilce`, Jak to działa → `/#jak-to-dziala`,
   FAQ → `/#faq`. Menu `footer`: produkt, O piłce, FAQ, Kontakt.
7. **Zasady** (Ustawienia → Zasady) – wklej i uzupełnij szablony z `docs/legal/`. Stopka linkuje je automatycznie.
   Dane sprzedawcy wpisz też w **Stopka → Informacje o sprzedawcy** i e-mail/telefon w **Stopka → Kontakt**.
   Szablony nie są poradą prawną – przed startem zleć ich weryfikację prawnikowi.
8. **Płatności** (Ustawienia → Płatności) – wybierz operatora (Shopify Payments albo zewnętrzny, np. obsługujący BLIK).
   - **Tryb testowy:** Shopify Payments → „Włącz tryb testowy” albo na sklepie deweloperskim
     „(do testów) Bogus Gateway”. Złóż zamówienie testowe przed startem.
   - **Logotypy** w koszyku i stopce pokazują się automatycznie dla metod, które Shopify zgłasza jako aktywne
     (`shop.enabled_payment_types`). Jeśli operator obsługuje metodę, której Shopify nie raportuje (często BLIK
     u zewnętrznych bramek), zaznacz ją w **Ustawienia motywu → Logotypy płatności** – dopiero po potwierdzeniu
     w panelu operatora.
9. **Wysyłka** (Ustawienia → Wysyłka i dostawa) – strefy i stawki. Opcjonalnie próg darmowej dostawy w
   **Ustawienia motywu → Koszyk** (pasek postępu w koszyku) – ustaw go tylko, jeśli taka stawka istnieje w Shopify.
10. **Zgody na cookies** – Ustawienia → Prywatność klientów → baner zgód (wymagany przy analityce/marketingu w UE).
11. **Rynki i waluta** – Polska / PLN. Domena – Ustawienia → Domeny.
12. Opcjonalnie: logo (Ustawienia motywu → Logo i favicon), favicon, obraz do udostępniania, linki do social mediów.

## Czego potrzebuję od Ciebie

- Dane techniczne produktu potwierdzone przez producenta (patrz `docs/PRODUCT-CONTENT.md`, sekcje 4 i 6).
- Dane firmy do regulaminu, polityk i stopki.
- Docelowa cena i ewentualna cena przed obniżką z historią cen z 30 dni.
- Wybrany operator płatności i lista metod, które faktycznie obsługuje.
- Metody i ceny dostawy.
- Dostęp do sklepu (Shopify CLI lub zaproszenie współpracownika), jeśli mam wgrać motyw za Ciebie.
- Lepsze zdjęcia produktu (min. 2048 px) i potwierdzenie praw do ich użycia.

## Ograniczenia podglądu lokalnego

Podgląd w `dev/` to atrapa – emuluje filtry i obiekty Liquid potrzebne temu motywowi, ale nie jest Shopify:
brak prawdziwego Checkout, rabatów, podatków, rynków, aplikacji i `content_for_header`; obrazy z CDN Shopify
są emulowane. Theme Check (oficjalne narzędzie Shopify) weryfikuje składnię i zgodność z platformą.
Ostateczny test zrób w `shopify theme dev` lub po wgraniu motywu jako nieopublikowanego.

## Znane problemy i uwagi

- **Rozdzielczość zdjęć:** dostarczone pliki mają ok. 225–450 px. Motyw serwuje je jako AVIF/WebP 1x/2x
  (2x to przeskalowanie – nie dodaje szczegółów). Na dużych ekranach są miękkie. Zalecane packshoty 2048 px+.
- **Zdjęcie 1** (piłka w pudełku) przedstawia produkt innej marki – nie zostało użyte.
- **Zdjęcie „cats”** wygląda na grafikę generowaną (miało znacznik „AI”, który usunięto, bo nie jest częścią produktu).
  Zalecam zastąpienie prawdziwym zdjęciem.
- **Zdjęcie „detail”** pokazuje nieco inny ogonek i obręcz – potwierdź, że to ten sam model.
- Twierdzenia oparte na zdjęciach (ładowanie USB, kabel w zestawie, wymienny ogonek) – do potwierdzenia, lista w `PRODUCT-CONTENT.md`.
- Szablony konta klienta nie są dołączone – Shopify używa nowych kont klientów (hostowanych przez Shopify).
- Próg darmowej dostawy w koszyku działa tylko w walucie sklepu (dla innych walut pasek się nie pokazuje).
- Platforma ODR UE została zamknięta w lipcu 2025 r. – dokumenty jej nie linkują.
