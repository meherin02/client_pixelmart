"use client";

import Link from "next/link";
import { moneyFromCents } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashHead, StatGrid } from "@/features/dashboard/ui";
import { MonthlyBarChart } from "@/features/dashboard/charts";

type SellerOverview = {
  products: { total: number; approved: number; pending: number; rejected: number; archived: number };
  grossCents: number; commissionCents: number; netCents: number; sales: number; averageRating: number;
  monthlySales: Array<{ month: string; grossCents: number; netCents: number; sales: number }>;
  bestSelling: Array<{ _id: string; name: string; totalSales: number; effectivePrice: number; ratingAverage: number }>;
};

export default function SellerOverviewPage() {
  const { pending, allowed } = useRoleGuard("seller");
  const { data, error, loading } = useDashboardFetch<SellerOverview>("/dashboard/seller/overview", allowed);
  if (pending || !allowed) return null;

  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Your overview" subtitle="Live figures computed from your products and verified paid orders." action={<Link className="button" href="/dashboard/seller/products/add">Add product</Link>} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <StatGrid items={[
        { label: "Total products", value: loading ? "—" : data?.products.total ?? 0 },
        { label: "Approved / Pending", value: loading ? "—" : `${data?.products.approved ?? 0} / ${data?.products.pending ?? 0}` },
        { label: "Paid sales", value: loading ? "—" : data?.sales ?? 0 },
        { label: "Estimated net earnings", value: loading ? "—" : moneyFromCents(data?.netCents ?? 0) },
        { label: "Gross sales", value: loading ? "—" : moneyFromCents(data?.grossCents ?? 0) },
        { label: "Average rating", value: loading ? "—" : `${(data?.averageRating ?? 0).toFixed(1)} ★` },
        { label: "Rejected products", value: loading ? "—" : data?.products.rejected ?? 0 },
        { label: "Platform commission (10%)", value: loading ? "—" : moneyFromCents(data?.commissionCents ?? 0) },
      ]} />
      <div className="dash-panels">
        <section className="dash-panel"><h3>Monthly sales & earnings</h3><MonthlyBarChart data={data?.monthlySales ?? []} series={[{ key: "grossCents", label: "Gross", color: "#0f6b64" }, { key: "netCents", label: "Net (90%)", color: "#c45737" }]} /></section>
        <section className="dash-panel">
          <h3>Best-selling products</h3>
          {data?.bestSelling.length ? <div className="list-stack">{data.bestSelling.map((p) => (
            <div key={p._id} style={{ display: "flex", justifyContent: "space-between", gap: 12, paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
              <div><Link className="link-accent" href={`/dashboard/seller/products/${p._id}`}>{p.name}</Link><p className="optional">{p.totalSales} sales · {p.ratingAverage.toFixed(1)}★</p></div>
              <strong>{moneyFromCents(Math.round((p.effectivePrice ?? 0) * 100))}</strong>
            </div>
          ))}</div> : <p className="text-muted">No approved products yet.</p>}
          <Link className="link-accent" style={{ display: "inline-block", marginTop: 16, fontSize: "0.88rem" }} href="/dashboard/seller/earnings">Full earnings report →</Link>
        </section>
      </div>
    </>
  );
}
