"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate, money } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const { pending, allowed } = useRoleGuard("admin");
  const { data, error, loading, reload } = useDashboardFetch<{ products: Product[] }>("/products/admin/all", allowed);
  const [busyId, setBusyId] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const products = data?.products ?? [];

  async function review(product: Product, status: "approved" | "rejected" | "archived") {
    let reason: string | undefined;
    if (status !== "approved") {
      reason = window.prompt(status === "rejected" ? "Why is this product being rejected?" : "Reason for archiving this product?")?.trim();
      if (!reason) return;
    }
    setBusyId(product._id);
    try {
      await authJson(`/products/admin/${encodeURIComponent(product._id)}/${status === "archived" ? "status" : "review"}`, {
        method: "PATCH",
        body: status === "archived" ? JSON.stringify({ status, reason }) : JSON.stringify({ status, reason }),
      });
      toast.success(`Product ${status}.`);
      reload(); setSelected(null);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Review could not be saved."); }
    finally { setBusyId(""); }
  }

  async function remove(product: Product) {
    if (!window.confirm(`Permanently delete "${product.name}"?`)) return;
    setBusyId(product._id);
    try {
      await authJson(`/products/admin/${encodeURIComponent(product._id)}`, { method: "DELETE" });
      toast.success("Product deleted.");
      reload(); setSelected(null);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not delete product. Archive it instead if it has paid sales."); }
    finally { setBusyId(""); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Platform administration" title="Product management" subtitle="Review pending submissions, archive listings, and expose rejection reasons to sellers." />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading products…</p>
        : !products.length ? <DashEmpty title="No products submitted" description="Creator submissions will appear here." />
          : <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Seller</th><th>Category</th><th>Price</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead>
              <tbody>{products.map((p) => (
                <tr key={p._id}>
                  <td><strong>{p.name}</strong>{p.rejectionReason && <p className="optional" style={{ color: "var(--danger)" }}>Rejection: {p.rejectionReason}</p>}</td>
                  <td>{p.sellerName}</td>
                  <td>{p.category}</td>
                  <td>{money(p.discountPrice ?? p.price)}</td>
                  <td><span className={`pill ${p.status}`}>{p.status}</span></td>
                  <td>{formatDate(p.createdAt)}</td>
                  <td><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" className="button small secondary" onClick={() => setSelected(p)}>View</button>
                    {p.status === "pending" && <>
                      <button type="button" className="button small" disabled={busyId === p._id} onClick={() => void review(p, "approved")}>Approve</button>
                      <button type="button" className="button small danger" disabled={busyId === p._id} onClick={() => void review(p, "rejected")}>Reject</button>
                    </>}
                    {p.status === "approved" && <button type="button" className="button small secondary" disabled={busyId === p._id} onClick={() => void review(p, "archived")}>Archive</button>}
                    {p.status !== "approved" && <button type="button" className="button small danger" disabled={busyId === p._id} onClick={() => void remove(p)}>Delete</button>}
                  </div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>}
      {selected && (
        <div className="card" style={{ marginTop: 24, maxWidth: 780 }}>
          <div className="card-top"><div><span className="eyebrow">{selected.category}</span><h3 style={{ marginTop: 6 }}>{selected.name}</h3></div><button type="button" className="button small secondary" onClick={() => setSelected(null)}>Close</button></div>
          <div style={{ display: "flex", gap: 18, marginTop: 16, flexWrap: "wrap" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={selected.thumbnailUrl} alt={selected.name} style={{ width: 220, borderRadius: 12, objectFit: "cover" }} />
            <div style={{ flex: 1, minWidth: 240 }}>
              <p className="text-muted">{selected.shortDescription}</p>
              <div className="meta-list">
                <div><span>Seller</span><strong>{selected.sellerName}</strong></div>
                <div><span>Price / Discount</span><strong>{money(selected.price)} / {selected.discountPrice !== undefined ? money(selected.discountPrice) : "—"}</strong></div>
                <div><span>File</span><strong>{selected.fileType} · {(selected.fileSize / (1024 * 1024)).toFixed(1)} MB</strong></div>
                <div><span>Status</span><span className={`pill ${selected.status}`}>{selected.status}</span></div>
                {selected.rejectionReason && <div><span>Rejection reason</span><strong>{selected.rejectionReason}</strong></div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
