/**
 * Opcje dostawy wyświetlane w koszyku i przekazywane do Stripe Checkout.
 *
 * Lista jest celowo pusta – koszty i przewoźników ustala sprzedawca. Dopóki nie dodasz
 * co najmniej jednej opcji, przycisk płatności jest wyłączony, a koszyk informuje o tym klienta.
 *
 * Przykład (kwoty w groszach):
 *   { id: "kurier", label: "Kurier", price: 1500, minDays: 1, maxDays: 2 },
 *   { id: "paczkomat", label: "Paczkomat", price: 1200, minDays: 1, maxDays: 2 },
 */

export interface ShippingOption {
  id: string;
  /** Nazwa widoczna dla klienta (koszyk i Stripe Checkout). */
  label: string;
  /** Cena w groszach, np. 1500 = 15 zł. 0 = darmowa dostawa. */
  price: number;
  /** Szacowany czas dostawy w dniach roboczych (opcjonalnie). */
  minDays?: number;
  maxDays?: number;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [];

/** Kraje, do których sklep wysyła (kody ISO). */
export const SHIPPING_COUNTRIES = ["PL"] as const;
