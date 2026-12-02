# PURRIVO Smart Ball – treści produktu do uzupełnienia

> Ten plik zbiera wszystko, co trzeba wpisać w Shopify, żeby karta produktu była kompletna.
> Pola `[UZUPEŁNIJ: …]` wymagają danych od producenta/dostawcy. **Nie publikuj parametrów,
> których nie potwierdza dokumentacja producenta** (karta produktu, instrukcja, deklaracja zgodności).

## 1. Dane podstawowe (Shopify: Produkty > Dodaj produkt)

| Pole | Wartość |
|---|---|
| Tytuł | PURRIVO Smart Ball |
| Uchwyt URL (handle) | `purrivo-smart-ball` |
| Cena | [UZUPEŁNIJ] zł |
| Cena przed obniżką („Porównaj z ceną”) | [UZUPEŁNIJ – tylko jeśli faktycznie obniżasz cenę] |
| SKU | [UZUPEŁNIJ] |
| Kod kreskowy (EAN/GTIN) | [UZUPEŁNIJ – z opakowania lub od dostawcy] |
| Waga do wysyłki | [UZUPEŁNIJ] |
| Śledzenie stanu magazynowego | włączone, „Kontynuuj sprzedaż po wyczerpaniu” – wyłączone |
| Kanały sprzedaży | Sklep internetowy |
| Szablon motywu | `product` (domyślny) |
| SEO – tytuł strony | PURRIVO Smart Ball – interaktywna piłka dla kota |
| SEO – opis | [UZUPEŁNIJ, ok. 140–155 znaków, np. „Piłka dla kota z ruchomym ogonkiem. Toczy się sama, ładowana przez USB. 14 dni na zwrot.” – tylko jeśli dane potwierdzone] |

Po utworzeniu produktu wybierz go w **Dostosuj motyw > Ustawienia motywu > Sklep > Główny produkt**
– przycisk „Kup teraz” na stronie głównej, w stopce i w pustym koszyku prowadzi do tego produktu.

## 2. Zdjęcia

Pliki gotowe do wgrania (2× rozdzielczość źródła, białe tło): `docs/product-images/`.

1. `purrivo-ball-hero.jpg` – zdjęcie główne. ALT: „Niebieska piłka PURRIVO Smart Ball z limonkowym ogonkiem”.
2. `purrivo-ball-detail.jpg` – ALT: „Piłka PURRIVO z bliska, obok koty gotowe do zabawy”.
3. `purrivo-ball-cats.jpg` – ALT: „Dwa koty bawiące się piłką PURRIVO”.

Zalecenie: zamów sesję packshot (min. 2048 × 2048 px, czyste tło, kilka ujęć: przód, profil,
ogonek, port ładowania, zawartość opakowania) oraz 2–3 zdjęcia lifestyle z prawdziwym kotem.
Obecne pliki źródłowe mają ok. 450 px szerokości.

## 3. Opis produktu (pole „Opis”)

Szablon – zostaw tylko zdania potwierdzone przez producenta:

```html
<p>PURRIVO Smart Ball to interaktywna piłka z ruchomym ogonkiem. Po włączeniu toczy się sama,
a ogonek podąża za nią – kot ma za czym gonić, nawet gdy Ty masz chwilę dla siebie.</p>
<p>[UZUPEŁNIJ: 1–2 zdania o trybach pracy, jeśli producent je podaje.]</p>
<p>[UZUPEŁNIJ: sposób ładowania i czas pracy – wyłącznie wartości z dokumentacji.]</p>
```

## 4. Specyfikacja (Dostosuj motyw > Produkt > sekcja „Szczegóły produktu”)

Każdy wiersz jest ukryty dla klientów, dopóki nie wpiszesz wartości. W edytorze widzisz podpowiedź.

| Parametr | Wartość | Źródło (do Twojej dokumentacji) |
|---|---|---|
| Wymiary | [UZUPEŁNIJ] | |
| Waga | [UZUPEŁNIJ] | |
| Materiał | [UZUPEŁNIJ] | |
| Akumulator i czas pracy | [UZUPEŁNIJ] | |
| Czas ładowania | [UZUPEŁNIJ] | |
| Tryby pracy | [UZUPEŁNIJ] | |
| Zawartość zestawu | [UZUPEŁNIJ] | |
| Producent | [UZUPEŁNIJ: nazwa, adres, e-mail/www] | GPSR art. 19 |
| Podmiot odpowiedzialny w UE | [UZUPEŁNIJ – wymagany, jeśli producent jest spoza UE] | GPSR art. 16 |
| Model / identyfikator produktu | [UZUPEŁNIJ: model, partia lub nr seryjny] | GPSR art. 19 |
| Ostrzeżenia dotyczące bezpieczeństwa | [UZUPEŁNIJ – z instrukcji, w języku polskim] | GPSR art. 19 |

Uzupełnij też trzy pytania w sekcji FAQ produktu (czas pracy, ładowanie, rozmiar kota)
– pytania z pustą odpowiedzią są ukryte dla klientów.

## 5. Najniższa cena z 30 dni (dyrektywa Omnibus)

Gdy ustawiasz cenę przed obniżką, musisz pokazać najniższą cenę z 30 dni przed obniżką.

1. Shopify: Ustawienia > Dane niestandardowe > Produkty > Dodaj definicję.
2. Nazwa: „Najniższa cena z 30 dni”, przestrzeń nazw i klucz: `custom.lowest_price_30d`,
   typ: **Liczba dziesiętna**.
3. W produkcie wpisz wartość w złotych (np. `179.00`). Motyw wyświetli ją pod ceną.

Jeśli w edytorze motywu przy cenie promocyjnej widzisz podpowiedź o brakującej wartości – to właśnie to pole.

## 6. Twierdzenia do potwierdzenia przed publikacją

Te informacje pojawiają się w szablonie strony (sekcje, FAQ, „O piłce”) na podstawie zdjęć.
Zweryfikuj je z producentem i usuń lub popraw, jeśli się nie zgadzają:

- [ ] Piłka jest ładowana kablem USB (na zdjęciach widać przewód).
- [ ] Kabel USB jest w zestawie.
- [ ] Ogonek jest wymienny/odczepiany (zdjęcie 2 pokazuje osobny ogonek z zaczepem).
- [ ] Piłka uruchamia się przyciskiem na obudowie.
- [ ] Wszystkie zdjęcia przedstawiają ten sam model (na zdjęciu „detail” ogonek i obręcz wyglądają nieco inaczej).
- [ ] Masz prawo do wykorzystania zdjęć (licencja od producenta/dostawcy).
- [ ] Piłka nie jest wodoodporna (zalecenie „nie zanurzaj w wodzie” w pielęgnacji).

Jeśli któryś punkt jest nieprawdziwy, zmień tekst w **Dostosuj motyw** (sekcje: Korzyści, Jak to działa,
FAQ, O piłce) – wszystkie treści są edytowalne bez zmian w kodzie.
