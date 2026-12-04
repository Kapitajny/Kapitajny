# Kadr – koncept 2 pod Shopify

Drugi koncept sklepu, zaprojektowany jako sklep na platformie Shopify: pasek ogłoszeń, baner, polecane
produkty z przyciskami „Dodaj do koszyka” i „Kup teraz”, lista produktów z sortowaniem, karta produktu
z rozwijanymi sekcjami, koszyk w wysuwanym panelu (szufladzie) i rozbudowane dokumenty prawne.

| Folder      | Zawartość                                                                  |
| ----------- | -------------------------------------------------------------------------- |
| `podglad/`  | podgląd sklepu (`index.html` + zdjęcia) – ten sam plik jest w artefakcie   |
| `polityki/` | regulamin, polityka prywatności, zwroty i reklamacje, dostawa – do Shopify |

Podgląd otworzysz, uruchamiając w folderze `podglad` dowolny serwer plików, np.
`python3 -m http.server`, albo w artefakcie na claude.ai. Koszyk w podglądzie działa w przeglądarce.
Przyciski „Przejdź do kasy” i „Wyślij wiadomość” informują, że to podgląd. W Shopify tę rolę przejmą
kasa i formularz kontaktowy platformy.

## Przeniesienie do Shopify – krok po kroku

### 1. Ustawienia sklepu
- **Ustawienia → Szczegóły sklepu:** nazwa „Kadr”, język polski, waluta PLN, strefa czasowa Warszawa.
- Tu wpisujesz **dane firmy** (nazwa, adres, e-mail). Shopify pokazuje je w kasie i w e-mailach
  z potwierdzeniem zamówienia, dlatego nie ma ich na stronach sklepu. Patrz też punkt „Ważne” niżej.

### 2. Motyw
Darmowy motyw **Dawn** ma wszystkie sekcje użyte w koncepcie. Odpowiedniki:

| Element konceptu                  | Sekcja w edytorze motywu                     |
| --------------------------------- | -------------------------------------------- |
| Pasek „Promocja… / 14 dni…”       | Pasek z ogłoszeniami (Announcement bar)      |
| Baner z dwoma produktami          | Kolaż (Collage) albo dwa bloki Obraz z tekstem |
| Cztery atuty pod banerem          | Wiele kolumn (Multicolumn)                   |
| Okulary AI / Rzutnik wideo z kupnem | Polecany produkt (Featured product) ×2     |
| „Zakupy w trzech krokach”         | Wiele kolumn albo Tekst sformatowany         |
| „Najczęstsze pytania”             | Zwijana zawartość (Collapsible content)      |
| Koszyk w panelu z prawej          | Ustawienia motywu → Koszyk → Typ: Szuflada   |

**Kolory** (Ustawienia motywu → Kolory): tło `#F8F7F3`, tło sekcji `#EEECE5`, tekst `#252525`,
przyciski `#252525`, akcent i znaczki promocji `#4B6550` / `#E2E8E1`, stopka i pasek ogłoszeń `#202522`.

**Czcionka:** w koncepcie użyto Geist. Jeśli nie ma jej w bibliotece czcionek Shopify, wybierz podobny,
prosty krój bezszeryfowy.

**Logo:** pliki SVG są w `sklep/public/brand/`. Do nagłówka użyj `kadr-logo-poziome.svg`, do ciemnej
stopki `kadr-logo-poziome-ciemne-tlo.svg`, jako favicon `kadr-symbol.svg`. Jeśli edytor wymaga
obrazu rastrowego, wyeksportuj PNG w podwójnej rozdzielczości.

### 3. Produkty
Dla każdego produktu: tytuł, opis (teksty niżej), **Cena** 349 / 249 zł i **Cena przed obniżką**
(compare-at price) 399 / 299 zł. Shopify sam przekreśli starą cenę i pokaże znaczek promocji.

- **Najniższa cena z 30 dni** (wymóg przy promocjach) nie jest pokazywana automatycznie. Dopisz ją
  w opisie produktu („Najniższa cena z 30 dni przed obniżką: 399 zł”) albo użyj aplikacji, która to robi.
- **Specyfikację techniczną** dopisz w opisie na podstawie danych producenta. W koncepcie są tylko
  informacje widoczne na zdjęciach (kolor, kształt, konstrukcja).
- **Zdjęcia:** wgraj oryginały w wysokiej rozdzielczości (od 1600 px), z potwierdzonymi prawami do użycia.
- Limit 5 sztuk na zamówienie z podglądu wymaga w Shopify osobnej aplikacji. Możesz z niego zrezygnować.

### 4. Dokumenty prawne
**Ustawienia → Zasady (Policies).** Otwórz pliki z folderu `polityki/` w przeglądarce, skopiuj treść
i wklej do odpowiednich pól:

| Pole w Shopify                         | Plik                        |
| -------------------------------------- | --------------------------- |
| Warunki korzystania z usługi (Terms)   | `regulamin.html`            |
| Zasady zwrotu pieniędzy (Refund)       | `zwroty-i-reklamacje.html`  |
| Polityka prywatności                   | `polityka-prywatnosci.html` |
| Zasady wysyłki (Shipping)              | `dostawa-i-platnosci.html`  |
| Informacje kontaktowe (Contact)        | dane firmy – patrz „Ważne”  |

Shopify linkuje te dokumenty w kasie. Dodaj je też do menu w stopce (**Sklep online → Nawigacja**).

### 5. Dostawa, płatności, kontakt, cookies
- **Ustawienia → Wysyłka i dostawa:** strefa „Polska”, przewoźnicy i stawki. To one pojawią się w kasie.
- **Ustawienia → Płatności:** włącz dostawcę płatności dostępnego dla Twojego konta.
- **Strony → Kontakt:** utwórz stronę z szablonem `contact`. Wiadomości trafią na e-mail sklepu.
- **Ustawienia → Prywatność klientów:** włącz baner zgody na pliki cookies (opisany w polityce prywatności).
- **Ustawienia → Powiadomienia:** w potwierdzeniu zamówienia dodaj link do regulaminu i formularza
  odstąpienia. Regulamin obiecuje, że klient dostanie je e-mailem.

## Ważne: dane sprzedawcy

Na życzenie strony sklepu nie zawierają NIP-u, adresu ani innych danych firmy. Prawo wymaga jednak,
żeby klient znał te dane **przed** zakupem: nazwę firmy, adres, e-mail, a jeśli działasz jako firma –
także NIP. Najprościej wpisać je w Shopify w polu **Informacje kontaktowe** (Ustawienia → Zasady).
Shopify pokaże je w stopce kasy, a pozostałe strony zostaną bez nich.

Dokumenty są wzorami przygotowanymi dla tego sklepu. Przed publikacją warto, żeby sprawdził je prawnik.

## Teksty produktów do skopiowania

**Okulary AI** – 349 zł (przed obniżką 399 zł)

> Okulary AI wyglądają jak klasyczna czarna oprawka, a w środku mają elektronikę, która łączy je
> z asystentem AI. Nosisz je jak zwykłe okulary – do pracy, na spacer i w podróż.
>
> Prostokątny kształt z wyraźnie zaznaczonymi narożnikami jest ponadczasowy i nie rzuca się w oczy,
> więc okulary pasują do codziennych stylizacji.

**Rzutnik wideo** – 249 zł (przed obniżką 299 zł)

> Rzutnik wideo zamienia jasną ścianę albo ekran projekcyjny w duży obraz. Sprawdzi się przy
> wieczornym filmie, meczu oglądanym w kilka osób czy pokazie zdjęć z wakacji.
>
> Korpus w kształcie walca jest osadzony na podstawie – odchylasz go, żeby skierować obraz tam,
> gdzie go potrzebujesz. Postawisz go na stoliku, komodzie albo półce.
