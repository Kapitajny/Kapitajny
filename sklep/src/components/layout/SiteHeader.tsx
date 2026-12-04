"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mainNav } from "@/config/site";
import { Logo } from "@/components/brand/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { BagIcon, CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const count = hydrated ? itemCount : 0;
  const cartLabel = count > 0 ? `Koszyk – produktów: ${count}` : "Koszyk – pusty";

  return (
    <>
      <a href="#tresc" className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Przejdź do treści
      </a>
      <header
        className={`sticky top-0 z-40 border-b transition-[background-color,border-color] duration-300 ${
          scrolled ? "border-line bg-paper/90 backdrop-blur-md" : "border-transparent bg-paper"
        }`}
      >
        <div className="wrap relative flex h-[4.5rem] items-center justify-between lg:h-20">
          <Link href="/" aria-label="Kadr – strona główna" className="-m-2 p-2">
            <Logo className="h-[1.625rem] w-auto lg:h-7" title={null} />
          </Link>

          <nav aria-label="Główna nawigacja" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
            <ul className="flex items-center gap-10 text-[0.9375rem]">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link py-1.5" aria-current={isActive(pathname, item.href) ? "page" : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="-mr-2 flex items-center">
            <Link
              href="/koszyk"
              aria-label={cartLabel}
              aria-current={pathname === "/koszyk" ? "page" : undefined}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-sand"
            >
              <BagIcon size={22} />
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-0.5 top-1 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-sage px-1 text-[0.6875rem] font-semibold text-white tnum"
                >
                  {count}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-sand md:hidden"
              aria-label="Otwórz menu"
              aria-expanded={menuOpen}
              aria-haspopup="dialog"
            >
              <MenuIcon size={22} />
            </button>
          </div>
        </div>
      </header>

      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} labelledBy="menu-mobilne" className="md:hidden">
        <div className="flex h-full flex-col">
          <div className="wrap flex h-[4.5rem] shrink-0 items-center justify-between">
            <Link href="/" onClick={() => setMenuOpen(false)} aria-label="Kadr – strona główna" className="-m-2 p-2">
              <Logo className="h-[1.625rem] w-auto" title={null} />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-sand"
              aria-label="Zamknij menu"
            >
              <CloseIcon size={22} />
            </button>
          </div>
          <nav aria-labelledby="menu-mobilne" className="wrap flex flex-1 flex-col pt-6">
            <h2 id="menu-mobilne" className="sr-only">
              Menu
            </h2>
            <ul>
              {[...mainNav, { href: "/koszyk", label: "Koszyk" } as const].map((item) => (
                <li key={item.href} className="border-b border-line">
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="flex items-center justify-between py-5 text-[2rem] font-medium tracking-[-0.03em] [font-variation-settings:'wdth'_84] aria-[current=page]:text-sage-ink"
                  >
                    {item.label}
                    {item.href === "/koszyk" && count > 0 && <span className="text-base font-normal text-muted tnum">{count} szt.</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Modal>
    </>
  );
}
