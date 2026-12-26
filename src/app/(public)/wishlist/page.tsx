"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import { useMarketplace } from "@/components/marketplace-context";
import { ProductCard } from "@/components/product-card";
import type { Product, Role } from "@/lib/types";

export default function WishlistPage() {
  const session = authClient.useSession();
  const { wishlist } = useMarketplace();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const user = session.data?.user as { role?: Role } | undefined;

  useEffect(() => {
    if (session.isPending) return;
    if (user?.role === "buyer") {
      void authJson<{ products: Product[] }>("/profile/wishlist")
        .then((body) => setProducts(body.products))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [session.isPending, user?.role, wishlist.join(",")]);

  return (
    <main className="container page">
      <span className="eyebrow">Saved for later</span>
      <h1 style={{ marginTop: 10 }}>Your wishlist</h1>
      {loading ? <p className="loading-block" aria-busy="true">Loading saved products…</p>
        : products.length ? <div className="product-grid" style={{ marginTop: 28 }}>{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          : <div className="empty-state" style={{ marginTop: 28 }}><h3>Nothing saved yet</h3><p>Tap the heart on any product card to keep it here.</p><Link className="button" href="/explore">Explore products</Link></div>}
    </main>
  );
}
