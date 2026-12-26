"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";

interface MarketplaceState {
  cart: string[];
  compare: string[];
  wishlist: string[];
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleCompare: (id: string) => boolean;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  setWishlist: (ids: string[]) => void;
  toggleWishlist: (id: string) => void;
}

const MarketplaceContext = createContext<MarketplaceState | null>(null);
const STORAGE_KEY = "pixelmart:basket";

function readStored(): { cart: string[]; compare: string[]; wishlist: string[] } {
  if (typeof window === "undefined") return { cart: [], compare: [], wishlist: [] };
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<{ cart: string[]; compare: string[]; wishlist: string[] }>;
    return {
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      compare: Array.isArray(parsed.compare) ? parsed.compare : [],
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
    };
  } catch {
    return { cart: [], compare: [], wishlist: [] };
  }
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ cart: string[]; compare: string[]; wishlist: string[] }>({ cart: [], compare: [], wishlist: [] });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(readStored());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const addToCart = useCallback((id: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.includes(id) ? prev.cart : [...prev.cart, id] }));
  }, []);
  const removeFromCart = useCallback((id: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((entry) => entry !== id) }));
  }, []);
  const clearCart = useCallback(() => setState((prev) => ({ ...prev, cart: [] })), []);
  const toggleCompare = useCallback((id: string) => {
    let added = false;
    setState((prev) => {
      if (prev.compare.includes(id)) return { ...prev, compare: prev.compare.filter((x) => x !== id) };
      if (prev.compare.length >= 3) return prev;
      added = true;
      return { ...prev, compare: [...prev.compare, id] };
    });
    return added;
  }, []);
  const removeCompare = useCallback((id: string) => {
    setState((prev) => ({ ...prev, compare: prev.compare.filter((x) => x !== id) }));
  }, []);
  const clearCompare = useCallback(() => setState((prev) => ({ ...prev, compare: [] })), []);
  const setWishlist = useCallback((ids: string[]) => setState((prev) => ({ ...prev, wishlist: ids })), []);
  const toggleWishlist = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      wishlist: prev.wishlist.includes(id) ? prev.wishlist.filter((x) => x !== id) : [...prev.wishlist, id],
    }));
  }, []);

  return (
    <MarketplaceContext.Provider value={{ ...state, addToCart, removeFromCart, clearCart, toggleCompare, removeCompare, clearCompare, setWishlist, toggleWishlist }}>
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error("useMarketplace must be used inside MarketplaceProvider");
  return ctx;
}

export function useCompareProducts(ids: string[]): Product[] {
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    if (!ids.length) { setProducts([]); return; }
    let active = true;
    Promise.all(ids.map((id) => fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"}/products/${encodeURIComponent(id)}`).then((r) => r.ok ? r.json() : null)))
      .then((results) => { if (active) setProducts(results.filter((r) => r?.product).map((r) => r.product as Product)); })
      .catch(() => { if (active) setProducts([]); });
    return () => { active = false; };
  }, [ids.join(",")]);
  return products;
}
