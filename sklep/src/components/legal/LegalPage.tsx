import Link from "next/link";
import type { ReactNode } from "react";
import { legalNav } from "@/config/site";
import { InfoIcon } from "@/components/ui/Icons";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

/**
 * Wspólny układ dokumentów: tytuł, oznaczenie wersji roboczej, spis treści i treść.
 * Dokumenty są projektami – wymagają danych sprzedawcy i weryfikacji prawnej przed startem sprzedaży.
 */
export function LegalPage({ title, intro, path, sections, draft = true }: { title: string; intro: ReactNode; path: string; sections: LegalSection[]; draft?: boolean }) {
  return (
    <div className="wrap pb-24 pt-10 sm:pt-14 lg:pb-32 lg:pt-16">
      <header className="max-w-3xl">
        <h1 className="t-h1">{title}</h1>
        <div className="t-lead mt-5 text-muted">{intro}</div>
      </header>

      {draft && (
        <div role="note" className="mt-10 flex max-w-3xl gap-3 border-l-2 border-sage bg-sand px-5 py-4 text-[0.9375rem] leading-relaxed">
          <InfoIcon size={20} className="mt-0.5 shrink-0 text-sage-ink" />
          <p>
            <strong className="font-semibold">Projekt dokumentu – wersja robocza.</strong> Treść wymaga uzupełnienia danych sprzedawcy i decyzji oznaczonych jako
            „do uzupełnienia” oraz weryfikacji przez prawnika przed rozpoczęciem sprzedaży. Nie stanowi porady prawnej.
          </p>
        </div>
      )}

      <div className="mt-14 grid gap-12 border-t border-line pt-12 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-3">
          <nav aria-label="Spis treści" className="lg:sticky lg:top-28">
            <h2 className="mb-4 text-[0.9375rem] font-medium">Spis treści</h2>
            <ol className="space-y-1 border-l border-line text-[0.9375rem]">
              {sections.map((section, i) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="-ml-px block border-l border-transparent py-1 pl-4 text-muted transition-colors hover:border-ink hover:text-ink">
                    <span className="tnum">{i + 1}.</span> {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="prose-doc min-w-0 max-w-[46rem] lg:col-span-8 lg:col-start-5">
          {sections.map((section, i) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id} className="first-of-type:mt-0">
                <span className="mr-2 text-muted tnum">{i + 1}.</span>
                {section.title}
              </h2>
              {section.content}
            </section>
          ))}

          <nav aria-label="Pozostałe dokumenty" className="mt-16 border-t border-line pt-8">
            <h2 className="!mt-0 !mb-3 !text-base">Pozostałe dokumenty</h2>
            <ul className="!list-none !pl-0">
              {legalNav
                .filter((item) => item.href !== path)
                .map((item) => (
                  <li key={item.href} className="!pl-0">
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
            </ul>
          </nav>
        </article>
      </div>
    </div>
  );
}
