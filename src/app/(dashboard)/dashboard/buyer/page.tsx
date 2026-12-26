"use client";

import Link from "next/link";
import { Download, ShoppingBag, Star } from "lucide-react";
import { moneyFromCents, formatDate } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead, StatGrid } from "@/features/dashboard/ui";

type BuyerOverview = {
  purchases: number; totalSpentCents: number; downloadableProducts: number; reviews: number;
  recentPurchases: Array<{ _id: string; totalAmount: number; currency: string; paymentStatus: string; createdAt: string; items: Array<{ productName: string }> }>;
  recentDownloads: Array<{ orderId: string; productId: string; productName: string; purchasedAt: string }>;
};

export default function BuyerOverviewPage() {
  const { pending, allowed } = useRoleGuard("buyer");
  const { data, error, loading } = useDashboardFetch<BuyerOverview>("/dashboard/buyer/overview", allowed);
  if (pending || !allowed) return null;

  return (
    <>
      <DashHead eyebrow="Buyer workspace" title="Your overview" subtitle="Your purchases, downloads, and reviews — calculated from your own order history." action={<Link className="button" href="/explore">Explore products</Link>} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <StatGrid items={[
        { label: "Total purchases", value: loading ? "—" : data?.purchases ?? 0 },
        { label: "Amount spent", value: loading ? "—" : moneyFromCents(data?.totalSpentCents ?? 0) },
        { label: "Downloadable products", value: loading ? "—" : data?.downloadableProducts ?? 0 },
        { label: "Reviews written", value: loading ? "—" : data?.reviews ?? 0 },
      ]} />
      <div className="dash-panels">
        <section className="dash-panel">
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><ShoppingBag size={17} /> Recent purchases</h3>
          {loading ? <p className="loading-block">Loading purchases…</p> : data?.recentPurchases.length ? (
            <div className="list-stack">
              {data.recentPurchases.map((order) => (
                <div className="order-row" key={order._id} style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBlock: 12, borderBottom: "1px solid var(--line)", flexWrap: "wrap" }}>
                  <div><strong>{order.items.map((i) => i.productName).join(", ")}</strong><p className="optional">{formatDate(order.createdAt)} · Order {order._id.slice(0, 8)}</p></div>
                  <div style={{ textAlign: "right" }}><strong>{moneyFromCents(order.totalAmount, order.currency)}</strong><br /><span className={`pill ${order.paymentStatus}`}>{order.paymentStatus}</span></div>
                </div>
              ))}
            </div>
          ) : <p className="text-muted">No purchases yet.</p>}
          <Link className="link-accent" style={{ display: "inline-block", marginTop: 14, fontSize: "0.88rem" }} href="/dashboard/buyer/purchases">View all purchases →</Link>
        </section>
        <section className="dash-panel">
          <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><Download size={17} /> Recently accessed downloads</h3>
          {loading ? <p className="loading-block">Loading downloads…</p> : data?.recentDownloads.length ? (
            <div className="list-stack">
              {data.recentDownloads.map((entry) => (
                <Link key={`${entry.orderId}-${entry.productId}`} className="quick-card" href="/dashboard/buyer/purchases" style={{ gridTemplateColumns: "1fr" }}>
                  <strong>{entry.productName}</strong>
                  <span>Purchased {formatDate(entry.purchasedAt)}</span>
                </Link>
              ))}
            </div>
          ) : <p className="text-muted">Your paid downloads will appear here.</p>}
        </section>
      </div>
      <div className="quick-grid">
        <Link className="quick-card" href="/dashboard/buyer/reviews"><Star size={18} color="var(--accent)" /><strong>My reviews</strong><span>Write or update reviews for purchased products.</span></Link>
        <Link className="quick-card" href="/dashboard/buyer/profile"><strong>Profile settings</strong><span>Update your name, photo, phone, and bio.</span></Link>
        <Link className="quick-card" href="/wishlist"><strong>Saved wishlist</strong><span>Keep track of products you want to revisit.</span></Link>
      </div>
    </>
  );
}
