"use client";

import { useState } from "react";
import { formatDate, moneyFromCents } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { Order, Pagination } from "@/lib/types";

export default function AdminOrdersPage() {
  const { pending, allowed } = useRoleGuard("admin");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Order | null>(null);
  const query = new URLSearchParams({ page: String(page), limit: "20" });
  if (q.trim()) query.set("q", q.trim());
  if (status) query.set("status", status);
  const { data, error, loading } = useDashboardFetch<{ orders: Order[]; pagination: Pagination }>(`/dashboard/admin/orders?${query.toString()}`, allowed, [q, status, page]);
  if (pending || !allowed) return null;
  const orders = data?.orders ?? [];
  return (
    <>
      <DashHead eyebrow="Platform administration" title="Order management" subtitle="Search by Order ID or buyer email and filter by payment status. Payment status is set only by verified Stripe webhooks." />
      <div className="catalog-bar">
        <form className="search-form" style={{ marginTop: 0, maxWidth: 380 }} onSubmit={(e) => { e.preventDefault(); setPage(1); }}>
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <input id="order-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order ID or buyer email…" />
          <button className="button small" type="submit">Search</button>
        </form>
        <select aria-label="Filter orders by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ minHeight: 40, borderRadius: 10, border: "1px solid var(--line)", padding: "0 10px" }}>
          <option value="">All statuses</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option><option value="failed">Failed</option>
        </select>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading orders…</p>
        : !orders.length ? <DashEmpty title="No matching orders" />
          : <div className="table-wrap"><table>
            <thead><tr><th>Order ID</th><th>Buyer</th><th>Products</th><th>Total</th><th>Payment</th><th>Order status</th><th>Date</th><th>Details</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o._id}>
                <td><code>{o._id.slice(0, 10)}</code></td>
                <td>{o.buyerName}<br /><span className="optional">{o.buyerEmail}</span></td>
                <td>{o.items.length} item{o.items.length === 1 ? "" : "s"}</td>
                <td><strong>{moneyFromCents(o.totalAmount, o.currency)}</strong></td>
                <td><span className={`pill ${o.paymentStatus}`}>{o.paymentStatus}</span></td>
                <td><span className={`pill ${o.orderStatus}`}>{o.orderStatus}</span></td>
                <td>{formatDate(o.createdAt)}</td>
                <td><button type="button" className="button small secondary" onClick={() => setSelected(o)}>View</button></td>
              </tr>
            ))}</tbody>
          </table></div>}
      {data && data.pagination.totalPages > 1 && <nav className="pagination" aria-label="Order pages">
        <button className="button small secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Previous</button>
        <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
        <button className="button small secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
      </nav>}
      {selected && <div className="card" style={{ marginTop: 24, maxWidth: 720 }}>
        <div className="card-top"><h3>Order {selected._id}</h3><button type="button" className="button small secondary" onClick={() => setSelected(null)}>Close</button></div>
        <div className="meta-list">
          <div><span>Buyer</span><strong>{selected.buyerName} ({selected.buyerEmail})</strong></div>
          <div><span>Payment status</span><span className={`pill ${selected.paymentStatus}`}>{selected.paymentStatus}</span></div>
          <div><span>Transaction ID</span><strong>{selected.transactionId ?? "Not validated"}</strong></div>
          <div><span>Gateway</span><strong>{selected.gateway}</strong></div>
          <div><span>Validated at</span><strong>{formatDate(selected.validatedAt)}</strong></div>
        </div>
        <div className="list-stack" style={{ marginTop: 14 }}>
          {selected.items.map((item) => <div key={item.productId} style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><span>{item.productName} · {item.sellerName}</span><strong>{moneyFromCents(item.unitAmount, selected.currency)}</strong></div>)}
        </div>
      </div>}
    </>
  );
}
