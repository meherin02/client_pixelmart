"use client";

import { formatDate, moneyFromCents } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { Pagination } from "@/lib/types";

type Sale = { orderId: string; purchaseDate: string; productId: string; productName: string; quantity: number; grossCents: number; commissionCents: number; netCents: number };

export default function SellerSalesPage() {
  const { pending, allowed } = useRoleGuard("seller");
  const { data, error, loading } = useDashboardFetch<{ sales: Sale[]; pagination: Pagination }>("/dashboard/seller/sales?limit=50", allowed);
  if (pending || !allowed) return null;
  const sales = data?.sales ?? [];
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Sales" subtitle="Order items from successfully paid orders containing your products. Platform commission is 10%." />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading sales…</p>
        : !sales.length ? <DashEmpty title="No paid sales yet" description="Your verified sales will appear here as soon as buyers complete checkout." href="/dashboard/seller/products" linkText="Manage products" />
          : <div className="table-wrap">
            <table>
              <thead><tr><th>Order ID</th><th>Product</th><th>Purchase date</th><th>Quantity</th><th>Gross sale</th><th>Commission (10%)</th><th>Net earnings</th></tr></thead>
              <tbody>{sales.map((sale, i) => (
                <tr key={`${sale.orderId}-${sale.productId}-${i}`}>
                  <td><code>{sale.orderId.slice(0, 10)}</code></td>
                  <td><strong>{sale.productName}</strong></td>
                  <td>{formatDate(sale.purchaseDate)}</td>
                  <td>{sale.quantity}</td>
                  <td>{moneyFromCents(sale.grossCents)}</td>
                  <td>−{moneyFromCents(sale.commissionCents)}</td>
                  <td><strong>{moneyFromCents(sale.netCents)}</strong></td>
                </tr>
              ))}</tbody>
            </table>
          </div>}
    </>
  );
}
