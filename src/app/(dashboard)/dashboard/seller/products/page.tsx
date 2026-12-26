"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate, money } from "@/lib/types";
import type { Product } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";

export default function SellerProductsPage() {
  const { pending, allowed } = useRoleGuard("seller");
  const { data, error, loading, reload } = useDashboardFetch<{ products: Product[] }>("/products/seller/mine", allowed);
  const [busyId, setBusyId] = useState("");
  const products = data?.products ?? [];

  async function archive(product: Product) {
    setBusyId(product._id);
    try {
      await authJson(`/products/${encodeURIComponent(product._id)}/archive`, { method: "PATCH" });
      toast.success("Product archived.");
      reload();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not archive product."); }
    finally { setBusyId(""); }
  }

  async function remove(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setBusyId(product._id);
    try {
      await authJson(`/products/${encodeURIComponent(product._id)}`, { method: "DELETE" });
      toast.success("Product deleted.");
      reload();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not delete product. Archive it instead if it has paid sales."); }
    finally { setBusyId(""); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="My products" subtitle="Only products you created. Editing key details returns the listing to pending review." action={<Link className="button" href="/dashboard/seller/products/add">Add product</Link>} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading your products…</p>
        : !products.length ? <DashEmpty title="No products yet" description="Submit your first digital asset for admin approval." href="/dashboard/seller/products/add" linkText="Add your first product" />
          : <div className="table-wrap">
            <table>
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Sales</th><th>Rating</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td><strong>{p.name}</strong>{p.rejectionReason && <p className="form-error" style={{ marginTop: 6, fontSize: "0.78rem" }}>Rejection reason: {p.rejectionReason}</p>}</td>
                    <td>{p.category}</td>
                    <td>{money(p.discountPrice ?? p.price)}</td>
                    <td>{p.totalSales}</td>
                    <td>{(p.ratingAverage ?? 0).toFixed(1)} ★</td>
                    <td><span className={`pill ${p.status}`}>{p.status}</span></td>
                    <td>{formatDate(p.createdAt)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <Link className="button small secondary" href={`/dashboard/seller/products/${p._id}`}>View</Link>
                        <Link className="button small secondary" href={`/dashboard/seller/products/${p._id}/edit`}>Edit</Link>
                        {p.status !== "archived" && <button type="button" className="button small secondary" disabled={busyId === p._id} onClick={() => void archive(p)}>Archive</button>}
                        {p.status !== "approved" && <button type="button" className="button small danger" disabled={busyId === p._id} onClick={() => void remove(p)}>Delete</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
    </>
  );
}
