"use client";

import Link from "next/link";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import { useCart } from "./CartProvider";

/** Komunikaty po dodaniu do koszyka – ogłaszane czytnikom ekranu (aria-live). */
export function Notices() {
  const { notices, dismiss } = useCart();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end sm:p-6">
      {notices.map((n) => (
        <div
          key={n.id}
          className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-md bg-night px-4 py-3.5 text-paper shadow-[0_18px_40px_-18px_rgb(32_37_34/0.7)] [animation:toast-in_260ms_var(--ease-out)_both]"
        >
          <CheckIcon size={20} className="mt-0.5 shrink-0 text-sage-light" />
          <div className="min-w-0 flex-1">
            <p className="text-[0.9375rem] font-medium leading-snug">{n.title}</p>
            {n.detail && <p className="mt-0.5 text-sm text-paper/70">{n.detail}</p>}
            {n.showCartLink && (
              <Link href="/koszyk" onClick={() => dismiss(n.id)} className="link-underline mt-2 inline-block text-sm font-medium text-paper">
                Przejdź do koszyka
              </Link>
            )}
          </div>
          <button type="button" onClick={() => dismiss(n.id)} className="-m-1.5 rounded p-1.5 text-paper/70 hover:text-paper" aria-label="Zamknij komunikat">
            <CloseIcon size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}
