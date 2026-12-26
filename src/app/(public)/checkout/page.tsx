"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import { moneyFromCents } from "@/lib/types";
import type { Role } from "@/lib/types";
import { useMarketplace } from "@/components/marketplace-context";

type SummaryItem = { productId: string; productName: string; sellerName: string; thumbnailUrl: string; regularAmount: number; unitAmount: number; discountAmount: number };
type Summary = { items: SummaryItem[]; subtotal: number; discountAmount: number; totalAmount: number; currency: string };

function CheckoutBody() {
  const router = useRouter();
  const search = useSearchParams();
  const session = authClient.useSession();
  const { cart, addToCart, removeFromCart, clearCart } = useMarketplace();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const direct = search.get("product");
  const ids = direct ? [...new Set([direct, ...cart])] : cart;
  const user = session.data?.user as { role?: Role } | undefined;

  useEffect(() => {
    if (direct) addToCart(direct);
  }, [direct, addToCart]);

  const load = useCallback(async () => {
    if (session.isPending || !user || !ids.length) { setSummary(null); return; }
    try {
      setError("");
      setSummary(await authJson<Summary>("/payments/summary", { method: "POST", body: JSON.stringify({ productIds: ids }) }));
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not calculate your order."); }
  }, [ids.join(","), session.isPending, user]);

  useEffect(() => { void load(); }, [load]);

  async function pay() {
    if (!user) { router.push("/login?next=%2Fcheckout"); return; }
    if (user.role !== "buyer") { toast.error("Only buyer accounts can purchase products."); return; }
    setBusy(true);
    try {
      const body = await authJson<{ checkoutUrl?: string }>("/payments/checkout", { method: "POST", body: JSON.stringify({ productIds: ids }) });
      if (!body.checkoutUrl) throw new Error("Checkout could not be started.");
      window.location.assign(body.checkoutUrl);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Checkout could not be started.");
      setBusy(false);
    }
  }

  if (session.isPending) return <main className="container page"><p className="loading-block">Checking your session…</p></main>;
  if (!user) return (
    <main className="container page">
      <div className="empty-state" style={{ maxWidth: 620, marginInline: "auto" }}>
        <span className="eyebrow">Checkout</span><h1 style={{ margin: "12px 0" }}>Sign in to check out</h1>
        <p className="text-muted">Your basket is saved. Sign in as a buyer to review your order summary and pay securely.</p>
        <Link className="button" href="/login?next=%2Fcheckout">Sign in</Link>
      </div>
    </main>
  );

  return (
    <main className="container page">
      <span className="eyebrow">Secure checkout</span>
      <h1 style={{ marginTop: 10 }}>Review your order</h1>
      <p className="text-muted" style={{ marginTop: 8 }}>Prices are calculated on the server from current approved listings. Payment is processed by Stripe.</p>
      {user.role !== "buyer" && <p className="form-error" style={{ marginTop: 18 }}>You are signed in as a {user.role}. Only buyer accounts can purchase products.</p>}

      {!ids.length ? (
        <div className="empty-state" style={{ marginTop: 28 }}><h3>Your basket is empty</h3><p>Find something useful on the shelf first.</p><Link className="button" href="/explore">Explore products</Link></div>
      ) : error ? (
        <p className="form-error" role="alert" style={{ marginTop: 24 }}>{error}</p>
      ) : !summary ? (
        <p className="loading-block" aria-busy="true">Calculating your order summary…</p>
      ) : (
        <div className="split-panel" style={{ marginTop: 32, alignItems: "start" }}>
          <div className="list-stack">
            {summary.items.map((item) => (
              <article className="card" key={item.productId} style={{ display: "flex", gap: 16, alignItems: "center" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.thumbnailUrl} alt={item.productName} style={{ width: 96, height: 72, borderRadius: 10, objectFit: "cover", border: "1px solid var(--line)" }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3>{item.productName}</h3>
                  <p className="text-muted" style={{ fontSize: "0.84rem" }}>by {item.sellerName}</p>
                  <p style={{ marginTop: 6, fontWeight: 700 }}>{moneyFromCents(item.unitAmount, summary.currency)}{item.discountAmount > 0 && <s style={{ color: "#909aa0", fontWeight: 400, marginLeft: 8, fontSize: "0.85rem" }}>{moneyFromCents(item.regularAmount, summary.currency)}</s>}</p>
                </div>
                <button type="button" className="icon-button" aria-label={`Remove ${item.productName}`} onClick={() => removeFromCart(item.productId)}><Trash2 size={16} /></button>
              </article>
            ))}
          </div>

          <aside className="detail-side">
            <h3>Order summary</h3>
            <div className="meta-list" style={{ marginTop: 18 }}>
              <div><span>Subtotal</span><strong>{moneyFromCents(summary.subtotal, summary.currency)}</strong></div>
              <div><span>Applicable discount</span><strong>−{moneyFromCents(summary.discountAmount, summary.currency)}</strong></div>
              <div style={{ borderTop: "1px solid var(--line)", paddingTop: 12, fontSize: "1.1rem" }}>
                <span><strong>Final amount</strong></span>
                <strong>{moneyFromCents(summary.totalAmount, summary.currency)}</strong>
              </div>
            </div>
            <button className="button full" disabled={busy || user.role !== "buyer"} onClick={() => void pay()}>
              {busy ? "Redirecting to Stripe…" : `Pay ${moneyFromCents(summary.totalAmount, summary.currency)} securely`}
            </button>
            <p className="optional" style={{ marginTop: 12, display: "flex", gap: 7, alignItems: "center" }}><ShieldCheck size={15} /> Payment verified by webhook before downloads unlock.</p>
            <button type="button" className="link-accent" style={{ background: "none", border: 0, cursor: "pointer", marginTop: 14, fontSize: "0.84rem" }} onClick={() => { clearCart(); toast.info("Basket cleared."); }}>Clear basket</button>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function CheckoutPage() {
  return <Suspense fallback={<main className="loading-block">Loading checkout…</main>}><CheckoutBody /></Suspense>;
}
