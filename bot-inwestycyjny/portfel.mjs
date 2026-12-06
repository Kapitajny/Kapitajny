// Logika fikcyjnego portfela: bez plików i sieci, żeby dało się ją łatwo testować.
// Kwoty pieniędzy trzymamy w groszach (liczby całkowite), żeby uniknąć błędów zaokrągleń.
// Ilości akcji mogą być ułamkowe – zaokrąglamy je do 6 miejsc po przecinku.

const MIEJSCA_ILOSCI = 1e6;

export const naGrosze = (zl) => Math.round(zl * 100);
export const naZlote = (grosze) => grosze / 100;
const zaokraglIlosc = (ilosc) => Math.floor(ilosc * MIEJSCA_ILOSCI + 1e-6) / MIEJSCA_ILOSCI;

export function nowyPortfel(budzetZl, data) {
  const grosze = naGrosze(budzetZl);
  if (!(grosze > 0)) throw new Error("Budżet musi być większy od zera.");
  return { utworzono: data, wplacono: grosze, gotowka: grosze, pozycje: {}, historia: [] };
}

function instrument(rynek, ticker) {
  const info = rynek[ticker];
  if (!info) throw new Error(`Nie znam instrumentu ${ticker}. Dodaj go do rynek.json.`);
  if (!(info.cena > 0)) throw new Error(`Brak ceny dla ${ticker}. Ustaw ją komendą "cena".`);
  return info;
}

// Kupno za podaną kwotę w złotych – jak u brokerów z akcjami ułamkowymi.
export function kup(portfel, rynek, ticker, kwotaZl, data) {
  const { cena, typ } = instrument(rynek, ticker);
  const kwota = naGrosze(kwotaZl);
  if (!(kwota > 0)) throw new Error("Kwota zakupu musi być większa od zera.");
  if (kwota > portfel.gotowka) {
    throw new Error(`Za mało gotówki: masz ${naZlote(portfel.gotowka).toFixed(2)} zł.`);
  }
  const ilosc = zaokraglIlosc(naZlote(kwota) / cena);
  if (ilosc <= 0) throw new Error("Kwota jest za mała, żeby kupić choćby ułamek jednostki.");

  const poz = portfel.pozycje[ticker] ?? { typ, ilosc: 0, koszt: 0 };
  poz.ilosc = zaokraglIlosc(poz.ilosc + ilosc);
  poz.koszt += kwota;
  portfel.pozycje[ticker] = poz;
  portfel.gotowka -= kwota;
  portfel.historia.push({ data, akcja: "kupno", ticker, ilosc, cena, kwota });
  return { ilosc, kwota };
}

// Sprzedaż podanej ilości jednostek (albo "wszystko").
export function sprzedaj(portfel, rynek, ticker, ile, data) {
  const { cena } = instrument(rynek, ticker);
  const poz = portfel.pozycje[ticker];
  if (!poz) throw new Error(`Nie masz w portfelu ${ticker}.`);
  const ilosc = ile === "wszystko" ? poz.ilosc : zaokraglIlosc(Number(ile));
  if (!(ilosc > 0)) throw new Error("Ilość do sprzedaży musi być większa od zera.");
  if (ilosc > poz.ilosc) throw new Error(`Masz tylko ${poz.ilosc} szt. ${ticker}.`);

  const kwota = naGrosze(ilosc * cena);
  const kosztCzesci = ilosc === poz.ilosc ? poz.koszt : Math.round((poz.koszt * ilosc) / poz.ilosc);
  const zysk = kwota - kosztCzesci;

  poz.ilosc = zaokraglIlosc(poz.ilosc - ilosc);
  poz.koszt -= kosztCzesci;
  if (poz.ilosc === 0) delete portfel.pozycje[ticker];
  portfel.gotowka += kwota;
  portfel.historia.push({ data, akcja: "sprzedaż", ticker, ilosc, cena, kwota, zysk });
  return { ilosc, kwota, zysk };
}

// Wycena portfela po bieżących cenach.
export function wycena(portfel, rynek) {
  const pozycje = Object.entries(portfel.pozycje).map(([ticker, poz]) => {
    const info = rynek[ticker] ?? {};
    const wartosc = naGrosze(poz.ilosc * (info.cena ?? 0));
    return {
      ticker,
      nazwa: info.nazwa ?? ticker,
      typ: poz.typ,
      ilosc: poz.ilosc,
      cena: info.cena,
      dataCeny: info.data,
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
