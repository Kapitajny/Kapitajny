/**
 * ★ Katalog sklepu – jedyne źródło danych o produktach (ceny, opisy, specyfikacja, zdjęcia).
 *
 * Ceny w groszach (34900 = 349 zł). Te same dane wykorzystuje serwer do wyliczenia kwoty
 * płatności – przeglądarka nie może narzucić ceny.
 *
 * Wartość `null` oznacza informację, której nie znamy i nie wymyślamy (np. parametry techniczne).
 * Na stronie takie pole jest wyświetlane jako „do uzupełnienia”. Uzupełnij je na podstawie
 * dokumentacji producenta – zamień `null` na tekst, np. value: "do 4 godzin".
 */

export interface ProductImage {
  /** Ścieżka do pliku w /public, np. "/images/products/okulary-ai.webp". Najlepiej PNG/WebP z przezroczystym tłem. */
  src: string;
  alt: string;
  /** Wymiary pliku w pikselach. */
  width: number;
  height: number;
  /**
   * Opcjonalne zbliżenie fragmentu tego samego zdjęcia (kolejne ujęcie w galerii):
   * `scale` – powiększenie, `origin` – punkt powiększenia w procentach (x y).
   */
  zoom?: { scale: number; origin: string };
}

export interface SpecRow {
  label: string;
  value: string | null;
}

export interface Product {
  slug: "okulary-ai" | "rzutnik-wideo";
  name: string;
  /** Jedno zdanie pod nazwą produktu. */
  tagline: string;
  /** Krótki opis na listach produktów. */
  summary: string;
  /** Opis na stronie produktu – kolejne akapity. `null` = akapit do uzupełnienia. */
  description: (string | null)[];
  /** Cena promocyjna (aktualna) w groszach. */
  price: number;
  /** Cena regularna (przed obniżką) w groszach. */
  regularPrice: number;
  /**
   * Najniższa cena z 30 dni przed wprowadzeniem obniżki (wymóg dyrektywy Omnibus).
   * Ustaw zgodnie z rzeczywistą historią cen.
   */
  lowestPrice30Days: number;
  specs: SpecRow[];
  /** Zawartość zestawu. `null` = pozycja do uzupełnienia. */
  inTheBox: (string | null)[];
  /** Zdjęcia produktu – pierwsze jest zdjęciem głównym (listy produktów, koszyk). */
  images: [ProductImage, ...ProductImage[]];
  /** Maksymalna liczba sztuk w jednym zamówieniu. */
  maxQuantity: number;
}

export const PRODUCTS: Product[] = [
  {
    slug: "okulary-ai",
    name: "Okulary AI",
    tagline: "Klasyczna oprawka na co dzień, z asystentem AI w środku.",
    summary: "Okulary z wbudowaną elektroniką, które łączą się z asystentem AI. Nosisz je jak zwykłe okulary.",
    description: [
      "Okulary AI wyglądają jak klasyczna, czarna oprawka, a w zausznikach mieszczą elektronikę, która łączy je z asystentem AI. Nosisz je jak zwykłe okulary.",
      null, // Opis funkcji zgodny z dokumentacją producenta (np. obsługa głosowa, aplikacja, sposób ładowania).
    ],
    price: 34900,
    regularPrice: 39900,
    lowestPrice30Days: 39900,
    specs: [
      { label: "Producent i model", value: null },
      { label: "Łączność", value: null },
      { label: "Zgodność z telefonami", value: null },
      { label: "Aplikacja", value: null },
      { label: "Bateria i czas pracy", value: null },
      { label: "Ładowanie", value: null },
      { label: "Soczewki", value: null },
      { label: "Materiał oprawki", value: null },
      { label: "Wymiary", value: null },
      { label: "Waga", value: null },
      { label: "Gwarancja producenta", value: null },
    ],
    inTheBox: ["Okulary AI", null, null],
    images: [
      { src: "/images/products/okulary-ai.webp", alt: "Okulary AI w czarnej oprawce, widok z przodu", width: 955, height: 342 },
      {
        src: "/images/products/okulary-ai.webp",
        alt: "Okulary AI – zbliżenie lewego narożnika oprawki",
        width: 955,
        height: 342,
        zoom: { scale: 1.9, origin: "6% 34%" },
      },
      {
        src: "/images/products/okulary-ai.webp",
        alt: "Okulary AI – zbliżenie mostka oprawki",
        width: 955,
        height: 342,
        zoom: { scale: 1.8, origin: "50% 30%" },
      },
    ],
    maxQuantity: 5,
  },
  {
    slug: "rzutnik-wideo",
    name: "Rzutnik wideo",
    tagline: "Duży obraz na ścianie – w salonie, w sypialni albo na działce.",
    summary: "Rzutnik w kształcie walca, osadzony na podstawie. Kierujesz go na ścianę lub ekran i oglądasz.",
    description: [
      "Rzutnik wideo zamienia jasną ścianę albo ekran projekcyjny w duży obraz. Sprawdzi się przy wieczornym filmie, meczu oglądanym w kilka osób czy pokazie zdjęć z wakacji.",
      "Korpus w kształcie walca jest osadzony na podstawie – odchylasz go, żeby skierować obraz tam, gdzie go potrzebujesz.",
      null, // Opis możliwości zgodny z dokumentacją producenta (np. źródła obrazu, regulacja ostrości, dźwięk).
    ],
    price: 24900,
    regularPrice: 29900,
    lowestPrice30Days: 29900,
    specs: [
      { label: "Producent i model", value: null },
      { label: "Rozdzielczość natywna", value: null },
      { label: "Jasność", value: null },
      { label: "Przekątna obrazu", value: null },
      { label: "Odległość projekcji", value: null },
      { label: "Złącza", value: null },
      { label: "Łączność bezprzewodowa", value: null },
      { label: "Głośnik", value: null },
      { label: "Zasilanie", value: null },
      { label: "Wymiary", value: null },
      { label: "Waga", value: null },
      { label: "Gwarancja producenta", value: null },
    ],
    inTheBox: ["Rzutnik wideo", null, null],
    images: [
      { src: "/images/products/rzutnik-wideo.webp", alt: "Biały rzutnik wideo w kształcie walca na podstawie, widok z boku", width: 509, height: 523 },
      {
        src: "/images/products/rzutnik-wideo.webp",
        alt: "Rzutnik wideo – zbliżenie przodu z obiektywem",
        width: 509,
        height: 523,
        zoom: { scale: 1.7, origin: "76% 20%" },
      },
      {
        src: "/images/products/rzutnik-wideo.webp",
        alt: "Rzutnik wideo – zbliżenie podstawy",
        width: 509,
        height: 523,
        zoom: { scale: 1.6, origin: "45% 96%" },
      },
    ],
    maxQuantity: 5,
  },
];

export function getProduct(slug: unknown): Product | undefined {
  return typeof slug === "string" ? PRODUCTS.find((p) => p.slug === slug) : undefined;
}

export const savingsOf = (p: Pick<Product, "price" | "regularPrice">) => Math.max(0, p.regularPrice - p.price);
