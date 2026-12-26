"use client";

import Link from "next/link";
import { moneyFromCents } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashHead, StatGrid } from "@/features/dashboard/ui";
import { MonthlyBarChart } from "@/features/dashboard/charts";

type AdminOverview = {
  users: { total: number; buyers: number; sellers: number; admins: number; active: number };
  products: { total: number; approved: number; pending: number; rejected: number; archived: number };
  pendingApprovals: number;
  orders: { total: number; paid: number; grossRevenueCents: number };
  monthlySales: Array<{ _id: string; revenueCents: number; sales: number }>;
  monthlyRegistrations: Array<{ _id: string; registrations: number }>;
  categoryDistribution: Array<{ category: string; count: number; approved: number }>;
};

export default function AdminOverviewPage() {
  const { pending, allowed } = useRoleGuard("admin");
  const { data, error, loading } = useDashboardFetch<AdminOverview>("/dashboard/admin/overview", allowed);
  if (pending || !allowed) return null;
  const months = data?.monthlySales.map((m) => ({ month: m._id, revenueCents: m.revenueCents, sales: m.sales })) ?? [];
  const regs = data?.monthlyRegistrations.map((m) => ({ month: m._id, registrations: m.registrations })) ?? [];

  return (
    <>
      <DashHead eyebrow="Platform administration" title="Overview" subtitle="All statistics are aggregated from live MongoDB records." />
      {error && <p className="form-error" role="alert">{error}</p>}
      <StatGrid items={[
        { label: "Total users", value: loading ? "—" : data?.users.total ?? 0 },
        { label: "Sellers / Buyers", value: loading ? "—" : `${data?.users.sellers ?? 0} / ${data?.users.buyers ?? 0}` },
        { label: "Products", value: loading ? "—" : data?.products.total ?? 0 },
        { label: "Pending approvals", value: loading ? "—" : data?.pendingApprovals ?? 0 },
        { label: "Total orders", value: loading ? "—" : data?.orders.total ?? 0 },
        { label: "Verified gross revenue", value: loading ? "—" : moneyFromCents(data?.orders.grossRevenueCents ?? 0) },
        { label: "Approved products", value: loading ? "—" : data?.products.approved ?? 0 },
        { label: "Active accounts", value: loading ? "—" : data?.users.active ?? 0 },
      ]} />
      <div className="dash-panels">
        <section className="dash-panel"><h3>Monthly sales & revenue</h3><MonthlyBarChart data={months} series={[{ key: "revenueCents", label: "Revenue ($)", color: "#0f6b64", money: false }, { key: "sales", label: "Orders (count)", color: "#c45737", money: false }]} money={false} /><p className="optional" style={{ marginTop: 6 }}>Revenue in USD and order counts from verified paid orders.</p></section>
        <section className="dash-panel"><h3>Monthly user registrations</h3><MonthlyBarChart data={regs} series={[{ key: "registrations", label: "New users", color: "#2f4858" }]} money={false} /></section>
      </div>
      <section className="dash-panel">
        <div className="card-top"><h3>Product category distribution</h3><Link className="link-accent" href="/dashboard/admin/products" style={{ fontSize: "0.86rem" }}>Manage products →</Link></div>
        {data?.categoryDistribution.length ? <div className="table-wrap" style={{ border: 0, marginTop: 12 }}>
          <table><thead><tr><th>Category</th><th>Total products</th><th>Approved</th></tr></thead>
            <tbody>{data.categoryDistribution.map((c) => <tr key={c.category}><td><strong>{c.category}</strong></td><td>{c.count}</td><td>{c.approved}</td></tr>)}</tbody>
          </table>
        </div> : <p className="text-muted" style={{ marginTop: 12 }}>No category data yet.</p>}
      </section>
    </>
  );
}
