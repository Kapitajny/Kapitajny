// Logika fikcyjnego portfela: bez plików i sieci, żeby dało się ją łatwo testować.
// Kwoty pieniędzy trzymamy w groszach (liczby całkowite), żeby uniknąć błędów zaokrągleń.
// Ilości mogą być ułamkowe – zaokrąglamy je do 8 miejsc po przecinku (wystarcza też dla krypto).
// Wyjątek: instrumenty z "ulamkowe": false (np. obligacje skarbowe) kupujemy tylko w całych sztukach.

const MIEJSCA_ILOSCI = 1e8;
const DZIEN_MS = 24 * 60 * 60 * 1000;

export const naGrosze = (zl) => Math.round(zl * 100);
export const naZlote = (grosze) => grosze / 100;
const zaokraglIlosc = (ilosc) => Math.floor(ilosc * MIEJSCA_ILOSCI + 1e-6) / MIEJSCA_ILOSCI;
const dniMiedzy = (od, do_) => Math.max(0, Math.floor((Date.parse(do_) - Date.parse(od)) / DZIEN_MS));

export function nowyPortfel(budzetZl, data) {
  const grosze = naGrosze(budzetZl);
  if (!(grosze > 0)) throw new Error("Budżet musi być większy od zera.");
  return {
    utworzono: data,
    wplacono: grosze,
    gotowka: grosze,
    pozycje: {},
    historia: [{ data, akcja: "wpłata", kwota: grosze }],
  };
}

export function wplac(portfel, kwotaZl, data) {
  const kwota = naGrosze(kwotaZl);
  if (!(kwota > 0)) throw new Error("Kwota wpłaty musi być większa od zera.");
  portfel.wplacono += kwota;
  portfel.gotowka += kwota;
  portfel.historia.push({ data, akcja: "wpłata", kwota });
  return kwota;
}

// Wartość jednej obligacji (np. EDO) w danym dniu: nominał + odsetki.
// Odsetki kapitalizują się co rok; "oprocentowanie" to lista stawek na kolejne lata
// (dla lat bez wpisanej stawki bierzemy ostatnią znaną).
export function wartoscObligacji(info, od, dzis) {
  const stawki = info.oprocentowanie ?? [0];
  const stawka = (rok) => stawki[Math.min(rok, stawki.length - 1)];
  const dni = dniMiedzy(od, dzis);
  const pelneLata = Math.floor(dni / 365);
  let wartosc = info.cena;
  for (let rok = 0; rok < pelneLata; rok++) wartosc *= 1 + stawka(rok);
  return wartosc * (1 + (stawka(pelneLata) * (dni % 365)) / 365);
}

// Cena w złotych. Instrumenty notowane w obcej walucie ("waluta": "USD") przeliczamy
// kursem zapisanym w rynek.json pod kluczem np. "USDPLN".
export function cenaPLN(rynek, info) {
  if (!info.waluta || info.waluta === "PLN") return info.cena;
  const kurs = rynek[`${info.waluta}PLN`]?.cena;
  if (!(kurs > 0)) throw new Error(`Brak kursu ${info.waluta}PLN w rynek.json.`);
  return info.cena * kurs;
}

// Cena jednej jednostki w złotych w danym dniu, liczona tak samo dla wyceny i sprzedaży.
function cenaJednostki(rynek, info, poz, dzis) {
  return info.typ === "obligacja" ? wartoscObligacji(info, poz.od, dzis) : cenaPLN(rynek, info);
}

// Przy instrumentach w obcej walucie zapisujemy w historii też cenę oryginalną i kurs.
function walutaDoHistorii(rynek, info) {
  if (!info.waluta || info.waluta === "PLN") return {};
  return { waluta: info.waluta, cenaWaluta: info.cena, kursWaluty: rynek[`${info.waluta}PLN`].cena };
}

function instrument(rynek, ticker) {
  const info = rynek[ticker];
  if (!info) throw new Error(`Nie znam instrumentu ${ticker}. Dodaj go do rynek.json.`);
  if (!(info.cena > 0)) throw new Error(`Brak ceny dla ${ticker}. Ustaw ją komendą "cena".`);
  if (info.typ === "waluta") throw new Error(`${ticker} to kurs waluty – służy tylko do przeliczeń.`);
  return info;
}

// Kupno za podaną kwotę w złotych – jak u brokerów z akcjami ułamkowymi.
// Dla instrumentów bez części ułamkowych kupujemy tyle całych sztuk, ile się zmieści.
export function kup(portfel, rynek, ticker, kwotaZl, data) {
  const info = instrument(rynek, ticker);
  const budzet = naGrosze(kwotaZl);
  if (!(budzet > 0)) throw new Error("Kwota zakupu musi być większa od zera.");
  if (budzet > portfel.gotowka) {
    throw new Error(`Za mało gotówki: masz ${naZlote(portfel.gotowka).toFixed(2)} zł.`);
  }

  const cena = cenaPLN(rynek, info);
  const calych = info.ulamkowe === false;
  const ilosc = calych ? Math.floor(naZlote(budzet) / cena) : zaokraglIlosc(naZlote(budzet) / cena);
  if (ilosc <= 0) {
    throw new Error(
      calych
        ? `${ticker} kupuje się tylko w całych sztukach po ${cena} zł.`
        : "Kwota jest za mała, żeby kupić choćby ułamek jednostki.",
    );
  }
  const kwota = calych ? naGrosze(ilosc * cena) : budzet;

  const poz = portfel.pozycje[ticker] ?? { typ: info.typ, od: data, ilosc: 0, koszt: 0 };
  poz.ilosc = zaokraglIlosc(poz.ilosc + ilosc);
  poz.koszt += kwota;
  portfel.pozycje[ticker] = poz;
  portfel.gotowka -= kwota;
  portfel.historia.push({ data, akcja: "kupno", ticker, ilosc, cena, ...walutaDoHistorii(rynek, info), kwota });
  return { ilosc, kwota, cena };
}

// Sprzedaż podanej ilości jednostek (albo "wszystko").
// Przy obligacjach odejmujemy opłatę za wcześniejszy wykup – nie więcej niż naliczone odsetki.
export function sprzedaj(portfel, rynek, ticker, ile, data) {
  const info = instrument(rynek, ticker);
  const poz = portfel.pozycje[ticker];
  if (!poz) throw new Error(`Nie masz w portfelu ${ticker}.`);
  const ilosc = ile === "wszystko" ? poz.ilosc : zaokraglIlosc(Number(ile));
  if (!(ilosc > 0)) throw new Error("Ilość do sprzedaży musi być większa od zera.");
  if (ilosc > poz.ilosc) throw new Error(`Masz tylko ${poz.ilosc} szt. ${ticker}.`);
  if (info.ulamkowe === false && !Number.isInteger(ilosc)) {
    throw new Error(`${ticker} sprzedaje się tylko w całych sztukach.`);
  }

  let cena = cenaJednostki(rynek, info, poz, data);
  if (info.typ === "obligacja" && info.oplataZaWykup) {
    const odsetki = cena - info.cena;
    cena -= Math.min(info.oplataZaWykup, odsetki);
  }
  const kwota = naGrosze(ilosc * cena);
  const kosztCzesci = ilosc === poz.ilosc ? poz.koszt : Math.round((poz.koszt * ilosc) / poz.ilosc);
  const zysk = kwota - kosztCzesci;

  poz.ilosc = zaokraglIlosc(poz.ilosc - ilosc);
  poz.koszt -= kosztCzesci;
  if (poz.ilosc === 0) delete portfel.pozycje[ticker];
  portfel.gotowka += kwota;
  portfel.historia.push({ data, akcja: "sprzedaż", ticker, ilosc, cena, ...walutaDoHistorii(rynek, info), kwota, zysk });
  return { ilosc, kwota, zysk };
}

// Wycena portfela po bieżących cenach (obligacje: nominał + odsetki na dzień "dzis").
export function wycena(portfel, rynek, dzis) {
  const pozycje = Object.entries(portfel.pozycje).map(([ticker, poz]) => {
    const info = rynek[ticker] ?? {};
    const cena = info.cena > 0 ? cenaJednostki(rynek, info, poz, dzis) : 0;
    const wartosc = naGrosze(poz.ilosc * cena);
    return {
      ticker,
      nazwa: info.nazwa ?? ticker,
      typ: poz.typ,
      ilosc: poz.ilosc,
      cenaZakupu: naZlote(poz.koszt) / poz.ilosc,
      cena,
      dataCeny: info.typ === "obligacja" ? dzis : info.data,
      koszt: poz.koszt,
      wartosc,
      zysk: wartosc - poz.koszt,
    };
  });
  const wartoscPozycji = pozycje.reduce((s, p) => s + p.wartosc, 0);
  const razem = wartoscPozycji + portfel.gotowka;
  for (const p of pozycje) p.udzial = razem > 0 ? p.wartosc / razem : 0;
  return { pozycje, gotowka: portfel.gotowka, razem, zysk: razem - portfel.wplacono };
}
