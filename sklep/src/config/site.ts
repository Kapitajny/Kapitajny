/**
 * Podstawowe dane sklepu. Pola z wartością `null` wymagają uzupełnienia przez właściciela –
 * na stronie są wyraźnie oznaczone jako „do uzupełnienia”. Nie wpisuj tu danych przykładowych.
 */

export const siteConfig = {
  name: "Kadr",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, ""),
  description: "Kadr – sklep internetowy z dwoma urządzeniami: okularami AI i rzutnikiem wideo. Jasne ceny, bezpieczna płatność, dostawa na terenie Polski.",
  allowIndexing: process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true",
} as const;

/** Dane sprzedawcy – wymagane prawem przy sprzedaży na odległość. */
export const seller: Record<
  "companyName" | "address" | "nip" | "regon" | "register" | "email" | "phone" | "phoneHours" | "returnAddress",
  string | null
> = {
  companyName: null, // np. pełna nazwa firmy z CEIDG / KRS
  address: null, // adres siedziby
  nip: null,
  regon: null,
  register: null, // „CEIDG” albo „KRS 0000…, Sąd Rejonowy …”
  email: null, // adres do kontaktu w sprawie zamówień
  phone: null,
  phoneHours: null, // np. godziny pracy infolinii
  returnAddress: null, // adres do zwrotów i reklamacji, jeśli inny niż siedziba
};

export const mainNav = [
  { href: "/", label: "Strona główna" },
  { href: "/sklep", label: "Sklep" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

export const legalNav = [
  { href: "/regulamin", label: "Regulamin sklepu" },
  { href: "/polityka-prywatnosci", label: "Polityka prywatności" },
  { href: "/zwroty-i-reklamacje", label: "Zwroty i reklamacje" },
  { href: "/dostawa", label: "Dostawa i płatności" },
] as const;
