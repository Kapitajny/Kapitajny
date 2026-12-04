import type { ReactNode } from "react";

/**
 * Wyraźne oznaczenie danych, które właściciel sklepu musi uzupełnić (np. NIP, adres, parametry).
 * Nie wpisujemy w ich miejsce wymyślonych wartości.
 */
export function Pending({ children, tone = "light" }: { children?: ReactNode; tone?: "light" | "dark" }) {
  if (tone === "dark") {
    return <span className="text-[0.95em] italic text-paper/60">{children ? `do uzupełnienia: ${children}` : "do uzupełnienia"}</span>;
  }
  return (
    <span className="rounded-[3px] border border-dashed border-sage/70 bg-sage-tint/60 px-1.5 py-0.5 text-[0.9em] text-ink">
      {children ? <>do uzupełnienia: {children}</> : "do uzupełnienia"}
    </span>
  );
}

/** Tekst albo oznaczenie „do uzupełnienia”, gdy wartość jest pusta. */
export function OrPending({ value, label }: { value: string | null | undefined; label?: ReactNode }) {
  return value ? <>{value}</> : <Pending>{label}</Pending>;
}
