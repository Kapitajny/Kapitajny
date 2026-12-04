import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Koszyk",
  description: "Twój koszyk w sklepie Kadr – zmień ilość, sprawdź podsumowanie i przejdź do płatności.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className="wrap pb-24 pt-10 sm:pt-14 lg:pb-32">
      <h1 className="t-h1">Koszyk</h1>
      <CartView />
    </div>
  );
}
