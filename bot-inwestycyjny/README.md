# Fikcyjny bot inwestycyjny

Portfel na niby: żadnych prawdziwych pieniędzy ani zleceń. Bot pozwala kupować akcje, ETF-y i krypto za kwotę w złotych (części ułamkowe) oraz obligacje skarbowe (całe sztuki). Wycenia portfel, pokazuje, co urosło, a co spadło, i zapisuje historię transakcji.

- `portfel.json`: gotówka, pozycje i historia transakcji
- `rynek.json`: instrumenty, jakie zna bot, i ich ostatnie ceny
- `portfel.mjs`: logika (kupno, sprzedaż, wycena); `bot.mjs`: komendy

## Komendy (z katalogu głównego repo)

```
npm run bot -- stan                    wycena portfela + co urosło / spadło
npm run bot -- wplac 100               dopłać gotówkę
npm run bot -- kup XDD 20              kup XDD za 20 zł
npm run bot -- kup EDO1236 100         kup 1 obligację (tylko całe sztuki)
npm run bot -- sprzedaj XDD 0.5        sprzedaj 0,5 szt.
npm run bot -- sprzedaj XDD wszystko
npm run bot -- cena XDD 23.10          wpisz nową cenę ręcznie
npm run bot -- odswiez                 pobierz kursy (akcje/ETF: stooq.pl, krypto: CoinGecko)
npm run bot -- rynek                   lista instrumentów
npm run bot -- historia                transakcje
npm run bot -- nowy 200                zacznij od nowa (kasuje portfel!)
npm run bot:test                       testy
```

Nowy instrument dodajesz, dopisując go do `rynek.json` (nazwa, typ, rynek, symbol na stooq, cena, data).

## Założenia

- Brak prowizji i podatku: na razie liczymy czysty wynik.
- Kupno „za kwotę”: ilość = kwota / cena, ucięta do 8 miejsc po przecinku.
- Obligacje (np. EDO): wartość = nominał + odsetki naliczane dziennie i kapitalizowane co rok według listy `oprocentowanie` w `rynek.json`. Stawkę na kolejny rok (inflacja + marża) dopisz, gdy będzie znana. Przy sprzedaży przed terminem bot odejmuje opłatę `oplataZaWykup` (3 zł za sztukę), ale nie więcej niż naliczone odsetki.
- Instrumenty zagraniczne (np. Tesla, EIMI) mają w `rynek.json` pole `"waluta": "USD"` i cenę w dolarach. Bot przelicza ją na złote kursem z wpisu `USDPLN`, więc wynik uwzględnia też zmiany kursu dolara. Kurs aktualizujesz tak jak cenę: `npm run bot -- cena USDPLN 4.10`.
- Ceny startowe: akcje i ETF z 2–4 grudnia 2026 r., krypto z 7 grudnia 2026 r. (zondacrypto). Mogą być nieaktualne.
