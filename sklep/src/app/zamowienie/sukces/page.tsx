import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderSuccessView } from "@/components/checkout/OrderViews";

export const metadata: Metadata = { title: "Zamówienie", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="wrap min-h-[50vh] pt-20" aria-busy="true" />}>
      <OrderSuccessView />
    </Suspense>
  );
}
