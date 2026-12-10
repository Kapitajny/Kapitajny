// Uruchom: npm run bot:test
import assert from "node:assert/strict";
import { test } from "node:test";
import { cenaPLN, kup, nowyPortfel, sprzedaj, wartoscObligacji, wplac, wycena } from "./portfel.mjs";

const rynek = () => ({
  XDD: { nazwa: "Mentzen S.A.", typ: "akcje", cena: 22.8 },
  ETF: { nazwa: "Jakiś ETF", typ: "ETF", cena: 100 },
  BTC: { nazwa: "Bitcoin", typ: "krypto", cena: 180900 },
  EDO: {
    nazwa: "EDO",
    typ: "obligacja",
    ulamkowe: false,
    cena: 100,
    oprocentowanie: [0.0535, 0.055],
    oplataZaWykup: 3,
  },
});

test("kupno za kwotę daje ułamek akcji i zmniejsza gotówkę", () => {
  const p = nowyPortfel(200, "2026-12-06");
  const { ilosc } = kup(p, rynek(), "XDD", 50, "2026-12-06");
  assert.equal(ilosc, 2.19298245);
  assert.equal(p.gotowka, 15000);
  assert.equal(p.pozycje.XDD.koszt, 5000);
});

test("nie da się kupić za więcej niż mamy gotówki", () => {
  const p = nowyPortfel(200, "d");
  assert.throws(() => kup(p, rynek(), "XDD", 200.01, "d"), /Za mało gotówki/);
});

test("nieznany ticker zgłasza błąd", () => {
  const p = nowyPortfel(200, "d");
  assert.throws(() => kup(p, rynek(), "ABC", 10, "d"), /Nie znam/);
});

test("wycena liczy zysk po zmianie ceny", () => {
  const p = nowyPortfel(200, "d");
  const r = rynek();
  kup(p, r, "ETF", 100, "d");
  r.ETF.cena = 110;
  const w = wycena(p, r, "d");
  assert.equal(w.razem, 21000);
  assert.equal(w.zysk, 1000);
  assert.equal(w.pozycje[0].zysk, 1000);
});

test("sprzedaż części i całości pozycji", () => {
  const p = nowyPortfel(200, "d");
  const r = rynek();
  kup(p, r, "ETF", 100, "d"); // 1 jednostka
  r.ETF.cena = 120;
  const czesc = sprzedaj(p, r, "ETF", 0.5, "d");
  assert.equal(czesc.kwota, 6000);
  assert.equal(czesc.zysk, 1000);
  const reszta = sprzedaj(p, r, "ETF", "wszystko", "d");
  assert.equal(reszta.zysk, 1000);
  assert.equal(p.pozycje.ETF, undefined);
  assert.equal(p.gotowka, 22000); // 100 zł niewydanej gotówki + 2 × 60 zł ze sprzedaży
});

test("nie da się sprzedać więcej niż się ma", () => {
  const p = nowyPortfel(200, "d");
  kup(p, rynek(), "ETF", 50, "d");
  assert.throws(() => sprzedaj(p, rynek(), "ETF", 1, "d"), /Masz tylko/);
});

test("wpłata zwiększa gotówkę i sumę wpłat", () => {
  const p = nowyPortfel(200, "d");
  wplac(p, 250, "d");
  assert.equal(p.gotowka, 45000);
  assert.equal(p.wplacono, 45000);
});

test("krypto: ułamek do 8 miejsc po przecinku", () => {
  const p = nowyPortfel(200, "d");
  const { ilosc } = kup(p, rynek(), "BTC", 90, "d");
  assert.equal(ilosc, 0.00049751);
});

test("obligacje kupuje się tylko w całych sztukach", () => {
  const p = nowyPortfel(250, "d");
  const { ilosc, kwota } = kup(p, rynek(), "EDO", 150, "d");
  assert.equal(ilosc, 1);
  assert.equal(kwota, 10000);
  assert.equal(p.gotowka, 15000);
  assert.throws(() => kup(p, rynek(), "EDO", 99, "d"), /całych sztukach/);
});

test("obligacja: odsetki naliczane dziennie i kapitalizowane co rok", () => {
  const info = rynek().EDO;
  assert.equal(wartoscObligacji(info, "2026-12-07", "2026-12-07"), 100);
  assert.ok(Math.abs(wartoscObligacji(info, "2026-12-07", "2027-06-07") - (100 + (5.35 * 182) / 365)) < 1e-9);
  // po 2 pełnych latach: 100 × 1,0535 × 1,055
  assert.ok(Math.abs(wartoscObligacji(info, "2026-12-07", "2028-12-06") - 100 * 1.0535 * 1.055) < 1e-9);
});

test("obligacja: wycena rośnie z czasem, wcześniejszy wykup kosztuje max. 3 zł z odsetek", () => {
  const p = nowyPortfel(100, "2026-12-07");
  const r = rynek();
  kup(p, r, "EDO", 100, "2026-12-07");
  const w = wycena(p, r, "2027-12-07"); // pełny rok: 105,35 zł
  assert.equal(w.pozycje[0].wartosc, 10535);
  const { kwota } = sprzedaj(p, r, "EDO", 1, "2027-12-07");
  assert.equal(kwota, 10235);

  const p2 = nowyPortfel(100, "2026-12-07");
  kup(p2, r, "EDO", 100, "2026-12-07");
  const { kwota: kwota2 } = sprzedaj(p2, r, "EDO", 1, "2026-12-17"); // odsetki < 3 zł
  assert.equal(kwota2, 10000);
});

test("instrument w dolarach: cena przeliczana na złote kursem USDPLN", () => {
  const r = { ...rynek(), USDPLN: { typ: "waluta", cena: 4 }, TSLA: { typ: "akcje", waluta: "USD", cena: 250 } };
  assert.equal(cenaPLN(r, r.TSLA), 1000);
  const p = nowyPortfel(100, "d");
  const { ilosc } = kup(p, r, "TSLA", 100, "d");
  assert.equal(ilosc, 0.1);
  assert.equal(p.historia.at(-1).cenaWaluta, 250);
  r.USDPLN.cena = 4.4; // złoty słabnie – pozycja w dolarach zyskuje 10%
  assert.equal(wycena(p, r, "d").pozycje[0].zysk, 1000);
  assert.throws(() => kup(p, r, "USDPLN", 1, "d"), /kurs waluty/);
});
