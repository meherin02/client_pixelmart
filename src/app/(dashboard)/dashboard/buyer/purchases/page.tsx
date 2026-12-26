"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate, moneyFromCents } from "@/lib/types";
import type { Order } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";

type Response = { orders: Order[]; pagination: { total: number; page: number; totalPages: number; pageSize: number } };

export default function BuyerPurchasesPage() {
  const { pending, allowed } = useRoleGuard("buyer");
  const { data, error, loading, reload } = useDashboardFetch<Response>("/dashboard/buyer/purchases?limit=30", allowed);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState("");
  const [page, setPage] = useState(1);
  const { data: paged } = useDashboardFetch<Response>(`/dashboard/buyer/purchases?page=${page}&limit=10`, allowed, [page]);
  const orders = paged?.orders ?? data?.orders ?? [];

  async function download(order: Order, productId: string, productName: string) {
    setBusy(`${order._id}-${productId}`);
    try {
      const body = await authJson<{ downloadUrl: string }>(`/dashboard/buyer/orders/${encodeURIComponent(order._id)}/products/${encodeURIComponent(productId)}/download`);
      window.open(body.downloadUrl, "_blank", "noopener,noreferrer");
      toast.success(`Preparing download for ${productName}.`);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Download unavailable."); }
    finally { setBusy(""); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Buyer workspace" title="My purchases" subtitle="Only your own orders are listed here." />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading && !orders.length ? <p className="loading-block" aria-busy="true">Loading your orders…</p>
        : !orders.length ? <DashEmpty title="No purchases yet" description="Your paid orders and private downloads will appear here." href="/explore" linkText="Explore products" />
          : <div className="table-wrap">
            <table>
              <thead><tr><th>Order ID</th><th>Purchase date</th><th>Products</th><th>Total</th><th>Payment</th><th>Order status</th><th>Details</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <Fragment key={order._id}>
                    <tr>
                      <td><code>{order._id.slice(0, 10)}</code></td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td>{order.items.length} product{order.items.length === 1 ? "" : "s"}</td>
                      <td><strong>{moneyFromCents(order.totalAmount, order.currency)}</strong></td>
                      <td><span className={`pill ${order.paymentStatus}`}>{order.paymentStatus}</span></td>
                      <td><span className={`pill ${order.orderStatus}`}>{order.orderStatus}</span></td>
                      <td><button className="icon-button" type="button" aria-label="Toggle order details" aria-expanded={expanded === order._id} onClick={() => setExpanded(expanded === order._id ? null : order._id)}><ChevronDown size={16} style={{ transform: expanded === order._id ? "rotate(180deg)" : "none" }} /></button></td>
                    </tr>
                    {expanded === order._id && (
                      <tr><td colSpan={7} style={{ background: "#faf9f5" }}>
                        <div className="list-stack">
                          {order.items.map((item) => (
                            <div key={item.productId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                              <div><strong>{item.productName}</strong><p className="optional">by {item.sellerName} · {moneyFromCents(item.unitAmount, order.currency)} × {item.quantity}</p></div>
                              {order.paymentStatus === "paid" ? (
                                <button className="button small" disabled={busy === `${order._id}-${item.productId}`} onClick={() => void download(order, item.productId, item.productName)}><Download size={14} /> {busy === `${order._id}-${item.productId}` ? "Preparing…" : "Download"}</button>
                              ) : <span className="optional">Paid downloads unlock after payment verification.</span>}
                            </div>
                          ))}
                          <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, fontSize: "0.83rem" }} className="text-muted">
                            Gateway: {order.gateway} · Transaction: {order.transactionId ?? "Pending"} · Validated: {formatDate(order.validatedAt)}
                          </div>
                        </div>
                      </td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>}
      {paged && paged.pagination.totalPages > 1 && (
        <nav className="pagination" aria-label="Purchase pages">
          <button className="button small secondary" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>← Previous</button>
          <span>Page {paged.pagination.page} of {paged.pagination.totalPages}</span>
          <button className="button small secondary" disabled={page >= paged.pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
        </nav>
      )}
      <div style={{ marginTop: 20 }}><Link className="link-accent" href="/dashboard/buyer/reviews">Review a purchased product →</Link></div>
    </>
  );
}
