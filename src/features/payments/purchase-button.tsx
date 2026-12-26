"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import { useMarketplace } from "@/components/marketplace-context";
import type { Product, Role } from "@/lib/types";

export function PurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const session = authClient.useSession();
  const { addToCart, cart } = useMarketplace();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const user = session.data?.user as { role?: Role } | undefined;
  const inCart = cart.includes(product._id);

  async function buyNow() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/checkout?product=${product._id}`)}`);
      return;
    }
    if (user.role !== "buyer") { setError("Only buyer accounts can purchase products. Switch to a buyer account to check out."); return; }
    setBusy(true); setError("");
    try {
      const body = await authJson<{ checkoutUrl?: string }>("/payments/checkout", {
        method: "POST", body: JSON.stringify({ productIds: [product._id] }),
      });
      if (!body.checkoutUrl) throw new Error("Checkout could not be started.");
      window.location.assign(body.checkoutUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Checkout could not be started.");
      setBusy(false);
    }
  }

  function addCart() {
    if (!user) {
      addToCart(product._id);
      toast.success("Added to your basket. Sign in as a buyer to check out.");
      return;
    }
    if (user.role !== "buyer") { toast.error("Only buyer accounts can purchase products."); return; }
    addToCart(product._id);
    toast.success("Added to your basket.");
    router.push("/checkout");
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button className="button" style={{ flex: 1, minWidth: 150 }} disabled={busy || session.isPending} onClick={() => void buyNow()}>
          {busy ? "Opening secure checkout…" : "Buy now"}
        </button>
        <button className="button secondary" onClick={addCart}>
          <ShoppingCart size={16} /> {inCart ? "In basket · Checkout" : "Add to cart"}
        </button>
      </div>
      {!user && <p className="optional" style={{ marginTop: 10 }}>Guests can browse freely — <Link className="link-accent" href={`/login?next=${encodeURIComponent(`/product/${product._id}`)}`}>sign in</Link> to purchase and download.</p>}
      {error && <p className="form-error" role="alert" style={{ marginTop: 12 }}>{error}</p>}
    </div>
  );
}
