import "server-only";

import { SHIPPING_OPTIONS } from "@/config/shipping";

/**
 * Konfiguracja serwera odczytywana ze zmiennych środowiskowych.
 * Klucze Stripe NIGDY nie trafiają do przeglądarki – ten moduł działa tylko po stronie serwera.
 */

export interface StripeConfig {
  secretKey: string;
  webhookSecret: string | null;
  mode: "test" | "live";
}

export function getStripeConfig(): StripeConfig | null {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return null;
  const mode = secretKey.startsWith("sk_live_") || secretKey.startsWith("rk_live_") ? "live" : "test";
  return { secretKey, webhookSecret: process.env.STRIPE_WEBHOOK_SECRET?.trim() || null, mode };
}

export type CheckoutReadiness =
  | { ready: true; mode: "test" | "live" }
  | { ready: false; reason: "PAYMENTS_NOT_CONFIGURED" | "SHIPPING_NOT_CONFIGURED"; message: string };

/** Czy sklep może przyjmować płatności (klucz Stripe i co najmniej jedna opcja dostawy). */
export function getCheckoutReadiness(): CheckoutReadiness {
  const stripe = getStripeConfig();
  if (!stripe) {
    return { ready: false, reason: "PAYMENTS_NOT_CONFIGURED", message: "Płatności online nie są jeszcze uruchomione. Zamówienie nie zostanie złożone." };
  }
  if (SHIPPING_OPTIONS.length === 0) {
    return { ready: false, reason: "SHIPPING_NOT_CONFIGURED", message: "Opcje dostawy nie są jeszcze skonfigurowane. Zamówienie nie zostanie złożone." };
  }
  return { ready: true, mode: stripe.mode };
}

/**
 * Adres sklepu używany w linkach powrotnych ze Stripe.
 * W produkcji ustaw NEXT_PUBLIC_SITE_URL – nie polegamy wtedy na nagłówkach żądania.
 */
export function getSiteUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new Error("Brak NEXT_PUBLIC_SITE_URL – ustaw adres sklepu w zmiennych środowiskowych.");
  }
  return new URL(request.url).origin;
}

export function getOrdersDbPath(): string {
  return process.env.ORDERS_DB_PATH?.trim() || "data/orders.sqlite";
}
