"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { getProduct } from "@/data/products";
import { clampQuantity, priceCart, type CartItemInput, type PricedCart } from "@/lib/cart";

/* ------------------------------------------------------------------------------------------------
 * Koszyk – zapisywany w localStorage przeglądarki, wyceniany zawsze z aktualnego katalogu.
 * ---------------------------------------------------------------------------------------------- */

const STORAGE_KEY = "kadr-cart-v1";

interface CartState {
  items: CartItemInput[];
  hydrated: boolean;
}

type Action =
  | { type: "hydrate"; items: CartItemInput[] }
  | { type: "add"; slug: string; quantity: number }
  | { type: "set"; slug: string; quantity: number }
  | { type: "remove"; slug: string }
  | { type: "clear" };

/** Normalizacja: tylko produkty z katalogu, ilości w limitach, bez duplikatów. */
function normalize(items: CartItemInput[]): CartItemInput[] {
  return priceCart(items).lines.map((l) => ({ slug: l.slug, quantity: l.quantity }));
}

function reducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case "hydrate":
      return { items: normalize(action.items), hydrated: true };
    case "add":
      return { ...state, items: normalize([...state.items, { slug: action.slug, quantity: action.quantity }]) };
    case "set": {
      const product = getProduct(action.slug);
      if (!product) return state;
      const quantity = clampQuantity(product, action.quantity);
      return { ...state, items: state.items.map((i) => (i.slug === action.slug ? { ...i, quantity } : i)) };
    }
    case "remove":
      return { ...state, items: state.items.filter((i) => i.slug !== action.slug) };
    case "clear":
      return { ...state, items: [] };
  }
}

function readStorage(): CartItemInput[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const data = raw ? (JSON.parse(raw) as { items?: unknown }) : null;
    return Array.isArray(data?.items) ? (data.items as CartItemInput[]) : [];
  } catch {
    return [];
  }
}

export interface Notice {
  id: number;
  title: string;
  detail?: string;
  showCartLink?: boolean;
}

interface CartContextValue extends PricedCart {
  hydrated: boolean;
  quantityOf: (slug: string) => number;
  /** Dodaje sztuki; zwraca faktycznie dodaną liczbę (limit na produkt). */
  addItem: (slug: string, quantity?: number) => number;
  setQuantity: (slug: string, quantity: number) => void;
  removeItem: (slug: string) => void;
  clearCart: () => void;
  notices: Notice[];
  notify: (notice: Omit<Notice, "id">) => void;
  dismiss: (id: number) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { items: [], hydrated: false });
  const [notices, setNotices] = useState<Notice[]>([]);
  const noticeId = useRef(0);

  const notify = useCallback((notice: Omit<Notice, "id">) => {
    const id = ++noticeId.current;
    setNotices((current) => [...current.slice(-1), { ...notice, id }]);
    window.setTimeout(() => setNotices((current) => current.filter((n) => n.id !== id)), 5000);
  }, []);
  const dismiss = useCallback((id: number) => setNotices((current) => current.filter((n) => n.id !== id)), []);

  // Odczyt po zamontowaniu (localStorage nie istnieje podczas renderowania na serwerze).
  useEffect(() => {
    dispatch({ type: "hydrate", items: readStorage() });
    // Synchronizacja między kartami przeglądarki.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) dispatch({ type: "hydrate", items: readStorage() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items }));
    } catch {
      // Tryb prywatny / brak miejsca – koszyk działa dalej, tylko bez zapamiętywania.
    }
  }, [state]);

  const priced = useMemo(() => priceCart(state.items), [state.items]);

  const quantityOf = useCallback((slug: string) => state.items.find((i) => i.slug === slug)?.quantity ?? 0, [state.items]);

  const addItem = useCallback(
    (slug: string, quantity = 1) => {
      const product = getProduct(slug);
      if (!product) return 0;
      const current = state.items.find((i) => i.slug === slug)?.quantity ?? 0;
      const added = Math.max(0, Math.min(quantity, product.maxQuantity - current));
      if (added === 0) {
        notify({ title: `Masz już ${current} szt. w koszyku`, detail: `To maksymalna liczba sztuk produktu ${product.name} w jednym zamówieniu.`, showCartLink: true });
        return 0;
      }
      dispatch({ type: "add", slug, quantity: added });
      notify({
        title: `Dodano do koszyka: ${product.name}`,
        detail: added < quantity ? `Dodano ${added} szt. – limit to ${product.maxQuantity} szt. na zamówienie.` : added > 1 ? `${added} szt.` : undefined,
        showCartLink: true,
      });
      return added;
    },
    [notify, state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      ...priced,
      hydrated: state.hydrated,
      quantityOf,
      addItem,
      setQuantity: (slug, quantity) => dispatch({ type: "set", slug, quantity }),
      removeItem: (slug) => dispatch({ type: "remove", slug }),
      clearCart: () => dispatch({ type: "clear" }),
      notices,
      notify,
      dismiss,
    }),
    [priced, state.hydrated, quantityOf, addItem, notices, notify, dismiss],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
