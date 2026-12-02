# PURRIVO – design system

Premium minimalism dla jednego produktu. Kolor wnoszą zdjęcia piłki (niebieski korpus, limonkowy ogonek) –
interfejs pozostaje monochromatyczny, w pięciu barwach z briefu.

## Kolory (tokeny CSS w `theme/assets/base.css`)

| Token            | Hex       | Rola                                                        |
|------------------|-----------|-------------------------------------------------------------|
| `--c-bg`         | `#FAF9F6` | Warm White – tło strony                                     |
| `--c-cream`      | `#F1EEE8` | Cream – „sceny” pod zdjęciami produktu, panele              |
| `--c-line`       | `#E8E6E1` | Soft Grey – linie, obramowania pól, tła pól formularzy      |
| `--c-ink`        | `#202020` | Charcoal – tekst                                            |
| `--c-black`      | `#111111` | Black – przyciski główne, pasmo finalnego CTA               |
| `--c-muted`      | `#5F5D59` | Tekst pomocniczy (pochodna Charcoal)                        |
| `--c-muted-dark` | `#A39F98` | Tekst pomocniczy na czarnym tle                             |
| `--c-error` / `--c-success` | `#A4262C` / `#2D6A45` | Wyłącznie komunikaty stanu              |

Kontrast (WCAG 2.1): Charcoal/Warm White 15.5:1, Muted/Cream 5.7:1, Muted/Soft Grey 5.3:1,
Muted-dark/Black 7.2:1. Wszystkie pary tekstowe ≥ 4.5:1.

Zdjęcia na białym tle osadzone są na kremowych scenach z `mix-blend-mode: multiply` – białe tło fotografii
przyjmuje kolor sceny, więc packshoty z marketplace’u nie wyglądają jak wklejone prostokąty.

## Typografia

Jedna rodzina: **Purrivo Sans** = Bricolage Grotesque (SIL OFL 1.1), samodzielnie hostowana, zmienna
(oś `opsz` 12–96, `wght` 400–700), podzbiór łaciński + polskie znaki, 65 KB WOFF2, `font-display: swap`,
preload. Oś optycznego rozmiaru robi całą robotę: w dużych nagłówkach krój pokazuje charakterystyczne
„ink-trapy” (lekkość, zabawa), w tekście ciągłym jest spokojnym groteskiem.

| Rola      | Rozmiar                                   | Interlinia | Waga | opsz | Tracking |
|-----------|-------------------------------------------|-----------:|-----:|-----:|---------:|
| Display   | `clamp(3.25rem, 1.4rem + 7.4vw, 8rem)`     | 0.92       | 640  | 96   | -0.045em |
| H2        | `clamp(2.125rem, 1.4rem + 2.8vw, 3.75rem)` | 1.0        | 600  | 72   | -0.03em  |
| H3        | `1.375rem`                                | 1.2        | 600  | 24   | -0.012em |
| Lead      | `clamp(1.125rem, 1rem + .4vw, 1.3125rem)`  | 1.5        | 420  | 18   | 0        |
| Body      | `1.0625rem` (17 px)                       | 1.6        | 420  | 14   | 0        |
| Small     | `0.875rem`                                | 1.5        | 450  | 12   | 0.005em  |

Długość wiersza tekstu ≤ 62 znaki. Bez wersalików w etykietach, bez „eyebrow” nad nagłówkami.

## Układ, odstępy, kształty

- Kontener 1320 px, margines boczny `clamp(1rem, 4vw, 3rem)` (16 px na telefonie).
- Rytm sekcji `clamp(4.5rem, 2.5rem + 8vw, 10rem)`; siatka odstępów oparta na 4 px.
- Promienie z hierarchią: przyciski, pola i ilość – pigułka (999 px); sceny zdjęć – 28 px;
  miniatury, szuflada, akordeony – 16 px.
- Brak cieni dekoracyjnych. Jedyny cień: szuflada koszyka i mobilny pasek zakupu (warstwa nad treścią).
- Tekst wyrównany do lewej; centrowane są tylko: hasło w sekcji Showcase i finalne CTA.

```
HOME (desktop)
┌───────────────────────────────────────────────────────────┐
│ ogłoszenie                                                │
│ PURRIVO        Sklep  O piłce  FAQ                Koszyk 0 │
├───────────────────────────────────────────────────────────┤
│ Play more.                       ╭──────────────╮          │
│ Purr more.                       │  ( piłka )   │ scena    │
│ lead …                           │              │ kolista  │
│ [ Kup teraz ]  149,00 zł         ╰──────────────╯          │
├───────────────────────────────────────────────────────────┤
│ ikona  zaleta │ ikona  zaleta │ ikona  zaleta │ ikona …    │  bez kart, pionowe linie
├───────────────────────────────────────────────────────────┤
│              Smart play. Happy cats.                       │  kremowe pasmo,
│                  [ duże zdjęcie ]                          │  centrowane
├───────────────────────────────────────────────────────────┤
│ Jak to działa   ①────────②────────③                        │  prawdziwa sekwencja
├───────────────────────────────────────────────────────────┤
│ [ zdjęcie lifestyle ]   nagłówek / tekst                   │
├───────────────────────────────────────────────────────────┤
│ FAQ (lewa kolumna, sticky)   │ akordeony                   │
├───────────────────────────────────────────────────────────┤
│ ███ czarne pasmo: nagłówek + przycisk ███                  │
│ stopka                                                    │
└───────────────────────────────────────────────────────────┘
```

## Ruch

- Jeden zaplanowany moment: przy wczytaniu strony głównej piłka „wtacza się” na scenę
  (przesunięcie + obrót, 900 ms, `cubic-bezier(.2,.8,.2,1)`), wiersze nagłówka wyłaniają się z maski.
- Poza tym ruch tylko jako odpowiedź na działanie: szuflada koszyka, akordeony, hover przycisków (180 ms).
- `prefers-reduced-motion: reduce` wyłącza animacje.

## Ikony

Własne liniowe SVG (siatka 24, obrys 1.5, zaokrąglone końce) w `snippets/icon.liquid`. Bez emoji.

## Przegląd planu względem briefu (zmiany przed kodowaniem)

1. **Hero wersalikami + nadtytuł „SMART PLAY. HAPPY CATS.”** – pierwszy odruch. Zmienione: nagłówek w zapisie
   zdaniowym w kroju display (wersaliki są tu tylko w logotypie), a hasło marki zostało hasłem sekcji
   Showcase zamiast etykiety nad nagłówkiem – nadtytuły nad każdą sekcją to szablonowy wzorzec.
2. **Akcent w kolorze limonkowego ogonka na przyciskach** – odrzucone. Brief ogranicza paletę; kolor
   pochodzi wyłącznie ze zdjęć, interfejs jest czarno-kremowy, co wzmacnia produkt.
3. **Zalety w kartach z cieniem** – zastąpione kolumnami z ikoną i pionowymi liniami (bez „kit” kart SaaS).
4. **Numeracja 01/02/03** – użyta wyłącznie w „Jak to działa”, bo to faktyczna sekwencja kroków.
