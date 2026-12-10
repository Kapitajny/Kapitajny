#!/usr/bin/env node
// Fikcyjny bot inwestycyjny – obsługa z wiersza poleceń.
// Stan portfela trzymamy w portfel.json, ceny i listę instrumentów w rynek.json.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { kup, naZlote, nowyPortfel, sprzedaj, wplac, wycena } from "./portfel.mjs";

const PLIK_PORTFELA = fileURLToPath(new URL("./portfel.json", import.meta.url));
const PLIK_RYNKU = fileURLToPath(new URL("./rynek.json", import.meta.url));

const dzis = () => new Date().toISOString().slice(0, 10);
const czytaj = (plik) => JSON.parse(readFileSync(plik, "utf8"));
const zapisz = (plik, dane) => writeFileSync(plik, JSON.stringify(dane, null, 2) + "\n");
const liczba = (tekst) => Number(String(tekst).replace(",", "."));

const zl = (grosze) =>
  naZlote(grosze).toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " zł";
const zlZnak = (grosze) => (grosze > 0 ? "+" : "") + zl(grosze);
const proc = (x) => (x > 0 ? "+" : "") + (x * 100).toFixed(2).replace(".", ",") + "%";
const szt = (x) => x.toLocaleString("pl-PL", { maximumFractionDigits: 8 });
const kurs = (x) => (x ? x.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "?");

function wczytajPortfel() {
  if (!existsSync(PLIK_PORTFELA)) {
    throw new Error('Nie ma jeszcze portfela. Utwórz go: node bot.mjs nowy 200');
  }
  return czytaj(PLIK_PORTFELA);
}

function pokazStan(portfel, rynek) {
  const w = wycena(portfel, rynek, dzis());
  const wiersze = w.pozycje.map((p) => ({
    Ticker: p.ticker,
    Nazwa: p.nazwa,
    Typ: p.typ,
    Ilość: szt(p.ilosc),
    "Cena zakupu": kurs(p.cenaZakupu),
    "Cena teraz": kurs(p.cena),
    "Z dnia": p.dataCeny ?? "?",
    Koszt: zl(p.koszt),
    Wartość: zl(p.wartosc),
    "Zysk/strata": `${zlZnak(p.zysk)} (${proc(p.koszt ? p.zysk / p.koszt : 0)})`,
    Udział: (p.udzial * 100).toFixed(1).replace(".", ",") + "%",
  }));
  if (wiersze.length) console.table(wiersze);
  else console.log("Portfel nie ma jeszcze żadnych pozycji.");
  console.log(`Gotówka:        ${zl(w.gotowka)}`);
  console.log(`Wartość razem:  ${zl(w.razem)}  (wpłacono ${zl(portfel.wplacono)})`);
  console.log(`Wynik:          ${zlZnak(w.zysk)} (${proc(w.zysk / portfel.wplacono)})`);

  // Co urosło, a co spadło od zakupu.
  const grupa = (tytul, lista) =>
    console.log(
      `${tytul} ${lista.length ? lista.map((p) => `${p.ticker} ${zlZnak(p.zysk)} (${proc(p.zysk / p.koszt)})`).join(", ") : "—"}`,
    );
  console.log("");
  grupa("Urosły:    ", w.pozycje.filter((p) => p.zysk > 0).sort((a, b) => b.zysk / b.koszt - a.zysk / a.koszt));
  grupa("Spadły:    ", w.pozycje.filter((p) => p.zysk < 0).sort((a, b) => a.zysk / a.koszt - b.zysk / b.koszt));
  grupa("Bez zmian: ", w.pozycje.filter((p) => p.zysk === 0));
}

// Kursy akcji i ETF-ów ze stooq.pl (CSV), krypto z CoinGecko. Obligacje wyceniamy z oprocentowania,
// więc ich nie pobieramy. Gdy sieć nie działa, ceny trzeba wpisać ręcznie komendą "cena".
async function pobierzZeStooq(symbol) {
  const url = `https://stooq.pl/q/l/?s=${encodeURIComponent(symbol)}&f=sd2t2ohlcv&h&e=csv`;
  const odp = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!odp.ok) throw new Error(`HTTP ${odp.status}`);
  const [, wiersz] = (await odp.text()).trim().split(/\r?\n/);
  const pola = wiersz?.split(",") ?? [];
  const cena = Number(pola[6]);
  if (!(cena > 0)) throw new Error(`brak kursu w odpowiedzi: ${wiersz}`);
  return { cena, data: pola[1] };
}

async function pobierzZCoinGecko(id) {
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=pln`;
  const odp = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!odp.ok) throw new Error(`HTTP ${odp.status}`);
  const cena = Number((await odp.json())[id]?.pln);
  if (!(cena > 0)) throw new Error("brak kursu w odpowiedzi");
  return { cena, data: dzis() };
}

async function odswiezCeny(rynek) {
  for (const [ticker, info] of Object.entries(rynek)) {
    const zrodlo = info.stooq ? () => pobierzZeStooq(info.stooq) : info.coingecko ? () => pobierzZCoinGecko(info.coingecko) : null;
    if (!zrodlo) continue;
    try {
      const { cena, data } = await zrodlo();
      info.cena = cena;
      info.data = data;
      console.log(`${ticker}: ${cena.toFixed(2)} zł (${info.data})`);
    } catch (blad) {
      console.log(`${ticker}: nie udało się pobrać ceny (${blad.message}) – zostaje ${info.cena} zł`);
    }
  }
}

const POMOC = `Fikcyjny bot inwestycyjny – komendy:
  node bot.mjs nowy 200                 nowy portfel z budżetem 200 zł (kasuje stary!)
  node bot.mjs wplac 250                dopłać gotówkę do portfela
  node bot.mjs stan                     wycena portfela i lista: co urosło, co spadło
  node bot.mjs kup XDD 50               kup XDD za 50 zł (akcje ułamkowe)
  node bot.mjs kup EDO1236 100          kup 1 obligację (tylko całe sztuki po 100 zł)
  node bot.mjs sprzedaj XDD 1.5         sprzedaj 1,5 szt. XDD
  node bot.mjs sprzedaj XDD wszystko    sprzedaj całą pozycję
  node bot.mjs cena XDD 23.10           ustaw cenę ręcznie (data = dziś)
  node bot.mjs odswiez                  pobierz kursy (stooq.pl, krypto z CoinGecko)
  node bot.mjs rynek                    lista instrumentów i cen
  node bot.mjs historia                 lista transakcji`;

async function main([komenda = "pomoc", ...arg]) {
  const rynek = czytaj(PLIK_RYNKU);
  const ticker = arg[0]?.toUpperCase();

  switch (komenda) {
    case "nowy": {
      const portfel = nowyPortfel(liczba(arg[0] ?? 200), dzis());
      zapisz(PLIK_PORTFELA, portfel);
      console.log(`Utworzono portfel z budżetem ${zl(portfel.wplacono)}.`);
      break;
    }
    case "wplac": {
      const portfel = wczytajPortfel();
      const kwota = wplac(portfel, liczba(arg[0]), dzis());
      zapisz(PLIK_PORTFELA, portfel);
      console.log(`Wpłacono ${zl(kwota)}. Gotówka: ${zl(portfel.gotowka)}`);
      break;
    }
    case "stan":
      pokazStan(wczytajPortfel(), rynek);
      break;
    case "kup": {
      const portfel = wczytajPortfel();
      const { ilosc, kwota, cena } = kup(portfel, rynek, ticker, liczba(arg[1]), dzis());
      zapisz(PLIK_PORTFELA, portfel);
      const info = rynek[ticker];
      const wWalucie = info.waluta ? ` = ${kurs(info.cena)} ${info.waluta} × ${info.waluta}PLN ${rynek[`${info.waluta}PLN`].cena}` : "";
      console.log(`Kupiono ${szt(ilosc)} szt. ${ticker} za ${zl(kwota)} (po ${kurs(cena)} zł${wWalucie}).`);
      console.log(`Zostało gotówki: ${zl(portfel.gotowka)}`);
      break;
    }
    case "sprzedaj": {
      const portfel = wczytajPortfel();
      const ile = arg[1] === "wszystko" ? "wszystko" : liczba(arg[1]);
      const { ilosc, kwota, zysk } = sprzedaj(portfel, rynek, ticker, ile, dzis());
      zapisz(PLIK_PORTFELA, portfel);
      console.log(`Sprzedano ${szt(ilosc)} szt. ${ticker} za ${zl(kwota)}, wynik ${zlZnak(zysk)}.`);
      break;
    }
    case "cena": {
      if (!rynek[ticker]) throw new Error(`Nie znam instrumentu ${ticker}.`);
      const cena = liczba(arg[1]);
      if (!(cena > 0)) throw new Error("Podaj cenę większą od zera, np. 23.10");
      rynek[ticker].cena = cena;
      rynek[ticker].data = arg[2] ?? dzis();
      zapisz(PLIK_RYNKU, rynek);
      console.log(`${ticker}: ${cena} ${rynek[ticker].waluta ?? "zł"} (${rynek[ticker].data})`);
      break;
    }
    case "odswiez":
      await odswiezCeny(rynek);
      zapisz(PLIK_RYNKU, rynek);
      break;
    case "rynek":
      console.table(
        Object.entries(rynek).map(([t, i]) => ({
          Ticker: t,
          Nazwa: i.nazwa,
          Typ: i.typ,
          Rynek: i.rynek,
          Cena: i.cena,
          Waluta: i.waluta ?? "PLN",
          "Z dnia": i.data,
        })),
      );
      break;
    case "historia":
      console.table(
        wczytajPortfel().historia.map((h) => ({
          Data: h.data,
          Akcja: h.akcja,
          Ticker: h.ticker ?? "",
          Ilość: h.ilosc === undefined ? "" : szt(h.ilosc),
          Cena: h.cena === undefined ? "" : kurs(h.cena),
          Kwota: zl(h.kwota),
          Wynik: h.zysk === undefined ? "" : zlZnak(h.zysk),
        })),
      );
      break;
    default:
      console.log(POMOC);
  }
}

main(process.argv.slice(2)).catch((blad) => {
  console.error(`Błąd: ${blad.message}`);
  process.exitCode = 1;
});
