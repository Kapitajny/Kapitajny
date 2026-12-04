const formatter = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** Kwota w groszach → „349 zł” / „12,50 zł”. Spacja przed „zł” jest niełamliwa. */
export function formatPrice(grosze: number): string {
  const value = grosze / 100;
  const text = Number.isInteger(value) ? formatter.format(value) : new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" }).format(value);
  return text.replace(/\s/g, " ");
}
