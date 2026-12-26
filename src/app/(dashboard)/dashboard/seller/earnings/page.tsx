"use client";

import { moneyFromCents } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead, StatGrid } from "@/features/dashboard/ui";
import { MonthlyBarChart } from "@/features/dashboard/charts";

type Earnings = {
  grossCents: number; commissionCents: number; netCents: number; sales: number;
  monthly: Array<{ month: string; grossCents: number; commissionCents: number; netCents: number; sales: number }>;
  byProduct: Array<{ _id: string; productName: string; grossCents: number; commissionCents: number; netCents: number; sales: number }>;
};

export default function SellerEarningsPage() {
  const { pending, allowed } = useRoleGuard("seller");
  const { data, error, loading } = useDashboardFetch<Earnings>("/dashboard/seller/earnings", allowed);
  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Earnings" subtitle="Calculated from verified paid orders: 10% platform commission, 90% seller net earnings." />
      {error && <p className="form-error" role="alert">{error}</p>}
      <StatGrid items={[
        { label: "Total gross sales", value: loading ? "—" : moneyFromCents(data?.grossCents ?? 0) },
        { label: "Platform commission", value: loading ? "—" : moneyFromCents(data?.commissionCents ?? 0) },
        { label: "Estimated net earnings", value: loading ? "—" : moneyFromCents(data?.netCents ?? 0) },
        { label: "Units sold", value: loading ? "—" : data?.sales ?? 0 },
      ]} />
      <section className="dash-panel" style={{ marginBottom: 24 }}>
        <h3>Monthly earnings history</h3>
        <MonthlyBarChart data={data?.monthly ?? []} series={[{ key: "grossCents", label: "Gross", color: "#0f6b64" }, { key: "commissionCents", label: "Commission", color: "#e6a15c" }, { key: "netCents", label: "Net", color: "#c45737" }]} />
      </section>
      <section className="dash-panel">
        <h3>Earnings by product</h3>
        {data?.byProduct.length ? <div className="table-wrap" style={{ border: 0 }}>
          <table><thead><tr><th>Product</th><th>Units</th><th>Gross</th><th>Commission</th><th>Net</th></tr></thead>
            <tbody>{data.byProduct.map((p) => <tr key={p._id}><td><strong>{p.productName}</strong></td><td>{p.sales}</td><td>{moneyFromCents(p.grossCents)}</td><td>−{moneyFromCents(p.commissionCents)}</td><td><strong>{moneyFromCents(p.netCents)}</strong></td></tr>)}</tbody>
          </table>
        </div> : <DashEmpty title="No earnings yet" description="Verified sales of your approved products will show up here." />}
      </section>
    </>
  );
}
