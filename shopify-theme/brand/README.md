# KLARVO – identyfikacja marki

**KLARVO** – nazwa wywiedziona od „klar” (czysty, przejrzysty). Krótka, łatwa do wymówienia w wielu językach, brzmiąca technologicznie, pasująca do segmentu Premium Smart Home.

> Przed rejestracją domeny i rozpoczęciem sprzedaży sprawdź dostępność nazwy w bazach znaków towarowych (UPRP, EUIPO – eSearch plus, WIPO Global Brand Database) oraz dostępność domeny i nazw w mediach społecznościowych.

## Sygnet

Sygnet tworzy literę **K** z dwóch elementów:

- **pionowa kapsuła** – uproszczona sylwetka robota do mycia okien, a zarazem tafla szyby,
- **szewron** – ruch urządzenia po szybie; jego wierzchołek nie dotyka kapsuły, co daje „oddech” i lekkość.

Całość zbudowana jest geometrycznie na siatce (kapsuła 18 × 38, szewron o stałej grubości 4,4 jednostki). Źródło: `build_brand.py` – pliki można w każdej chwili wygenerować ponownie.

## Logotyp

Autorskie, geometryczne litery o stałej grubości kreski i poziomo ściętych zakończeniach. Litera **A** bez poprzeczki (Λ) oraz **K** z odsuniętym szewronem nawiązują do sygnetu. Szeroki odstęp między literami (tracking) buduje spokojny, premium charakter.

## Pliki

| Plik | Zastosowanie |
| --- | --- |
| `klarvo-logo-dark.svg` / `-light.svg` | Logo poziome (sygnet + logotyp) – jasne tło / ciemne tło |
| `klarvo-logotype-dark.svg` / `-light.svg` | Sam logotyp |
| `klarvo-sygnet-dark.svg` / `-light.svg` | Sam sygnet |
| `klarvo-icon-dark.svg` / `-light.svg` | Sygnet w kontenerze (ikona aplikacji, awatar social media) |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Favicon i ikona ekranu głównego iOS |
| `klarvo-icon-512.png` | Ikona rastrowa (np. dane strukturalne Organization, profile) |
| `brand-board.png` | Podgląd systemu identyfikacji |

W motywie logo jest osadzone jako snippet `snippets/klarvo-logo.liquid` (inline SVG w kolorze `currentColor`), dzięki czemu automatycznie przyjmuje kolor tekstu danego schematu kolorów – ciemne na jasnym nagłówku, białe w grafitowej stopce.

## Zasady użycia

- Pole ochronne: co najmniej wysokość kapsuły sygnetu ÷ 2 z każdej strony.
- Minimalna szerokość logo poziomego: 96 px (ekran), 25 mm (druk). Sygnet: 16 px.
- Nie zmieniaj proporcji, nie dodawaj cieni, obrysów, gradientów ani efektów.
- Logo występuje wyłącznie w czerni `#0B0B0C` lub bieli `#FFFFFF`.

## Kolory

| Nazwa | HEX | Rola |
| --- | --- | --- |
| Czerń KLARVO | `#0B0B0C` | Logo, przyciski główne, sekcje akcentowe |
| Grafit | `#1D1D1F` | Tekst, stopka |
| Szarość 600 | `#6E6E73` | Tekst pomocniczy |
| Szarość 300 | `#D2D2D7` | Obramowania pól |
| Szarość 200 | `#E8E8ED` | Tła pomocnicze |
| Szarość 100 | `#F5F5F7` | Tła sekcji, karty |
| Biel | `#FFFFFF` | Tło podstawowe |

Bez gradientów. Kontrasty tekstu spełniają WCAG 2.1 AA.

## Typografia

**Inter** (biblioteka czcionek Shopify): nagłówki 600 z ujemnym światłem (−0,02 do −0,035 em), tekst 400. Nadtytuły – wersaliki 13 px, światło +0,08 em.

## Ikony

Autorski zestaw ikon liniowych (`snippets/klarvo-icon.liquid`): siatka 24 px, kreska 1,5 px, zaokrąglone zakończenia, kolor `currentColor`.
