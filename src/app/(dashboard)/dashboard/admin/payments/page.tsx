"use client";

import { useState } from "react";
import { formatDate, moneyFromCents } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { Pagination } from "@/lib/types";

type Transaction = {
  _id: string; transactionId: string | null; orderId: string; buyerName: string; buyerEmail: string;
  gateway: string; amount: number; currency: string; paymentStatus: string; validatedAt: string | null; createdAt: string;
};

export default function AdminPaymentsPage() {
  const { pending, allowed } = useRoleGuard("admin");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (q.trim()) params.set("q", q.trim());
  if (status) params.set("status", status);
  const { data, error, loading } = useDashboardFetch<{ transactions: Transaction[]; pagination: Pagination }>(`/payments/admin/transactions?${params.toString()}`, allowed, [q, status, page]);
  if (pending || !allowed) return null;
  const rows = data?.transactions ?? [];
  return (
    <>
      <DashHead eyebrow="Platform administration" title="Payment management" subtitle="Gateway validation records for support and auditing. Sensitive card data is never stored or displayed." />
      <div className="catalog-bar">
        <form className="search-form" style={{ marginTop: 0, maxWidth: 380 }} onSubmit={(e) => { e.preventDefault(); setPage(1); }}>
          <label htmlFor="tx-search" className="sr-only">Search transaction ID</label>
          <input id="tx-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search transaction ID or buyer…" />
          <button className="button small" type="submit">Search</button>
        </form>
        <select aria-label="Filter payments by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ minHeight: 40, borderRadius: 10, border: "1px solid var(--line)", padding: "0 10px" }}>
          <option value="">All statuses</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option><option value="failed">Failed</option>
        </select>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading payments…</p>
        : !rows.length ? <DashEmpty title="No matching transactions" />
          : <div className="table-wrap"><table>
            <thead><tr><th>Transaction ID</th><th>Order ID</th><th>Buyer</th><th>Gateway</th><th>Amount</th><th>Status</th><th>Validated</th></tr></thead>
            <tbody>{rows.map((t) => (
              <tr key={t._id}>
                <td><code>{t.transactionId ?? "—"}</code></td>
                <td><code>{t.orderId.slice(0, 10)}</code></td>
                <td>{t.buyerName}<br /><span className="optional">{t.buyerEmail}</span></td>
                <td>{t.gateway}</td>
                <td><strong>{moneyFromCents(t.amount, t.currency)}</strong></td>
                <td><span className={`pill ${t.paymentStatus}`}>{t.paymentStatus}</span></td>
                <td>{formatDate(t.validatedAt)}</td>
              </tr>
            ))}</tbody>
          </table></div>}
      {data && data.pagination.totalPages > 1 && <nav className="pagination" aria-label="Payment pages">
        <button className="button small secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Previous</button>
        <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
        <button className="button small secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
      </nav>}
    </>
  );
}
