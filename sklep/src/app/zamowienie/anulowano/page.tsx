import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderCancelledView } from "@/components/checkout/OrderViews";

export const metadata: Metadata = { title: "Płatność przerwana", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="wrap min-h-[50vh] pt-20" aria-busy="true" />}>
      <OrderCancelledView />
    </Suspense>
  );
}
