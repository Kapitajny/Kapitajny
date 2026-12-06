# Fikcyjny bot inwestycyjny

Portfel na niby: żadnych prawdziwych pieniędzy ani zleceń. Bot pozwala kupować akcje i ETF-y za kwotę w złotych (części ułamkowe), wycenia portfel i zapisuje historię transakcji.

- `portfel.json`: gotówka, pozycje i historia transakcji
- `rynek.json`: instrumenty, jakie zna bot, i ich ostatnie ceny
- `portfel.mjs`: logika (kupno, sprzedaż, wycena); `bot.mjs`: komendy

## Komendy (z katalogu głównego repo)

```
npm run bot -- stan                    wycena portfela
npm run bot -- kup XDD 20              kup XDD za 20 zł
npm run bot -- sprzedaj XDD 0.5        sprzedaj 0,5 szt.
npm run bot -- sprzedaj XDD wszystko
npm run bot -- cena XDD 23.10          wpisz nową cenę ręcznie
npm run bot -- odswiez                 pobierz kursy ze stooq.pl
npm run bot -- rynek                   lista instrumentów
npm run bot -- historia                transakcje
npm run bot -- nowy 200                zacznij od nowa (kasuje portfel!)
npm run bot:test                       testy
```

Nowy instrument dodajesz, dopisując go do `rynek.json` (nazwa, typ, rynek, symbol na stooq, cena, data).

## Założenia

- Brak prowizji i podatku: na razie liczymy czysty wynik.
- Kupno „za kwotę”: ilość = kwota / cena, ucięta do 6 miejsc po przecinku.
- Ceny startowe pochodzą z serwisów giełdowych z 2–4 grudnia 2026 r. i mogą być nieaktualne.
