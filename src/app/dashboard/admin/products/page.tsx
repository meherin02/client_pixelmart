"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type AdminProduct = { _id: string; name: string; category: string; price: number; status: string; sellerName: string; createdAt: string; rejectionReason?: string | null };
export default function AdminProductsPage() {
  const session = authClient.useSession();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  useEffect(() => {
    if (session.isPending || !session.data?.user) return;
    void authenticatedFetch("/products/admin/all").then(async (response) => {
      const body = await response.json() as { products?: AdminProduct[]; message?: string };
      if (!response.ok) throw new Error(body.message ?? "Products could not be loaded.");
      setProducts(body.products ?? []);
    }).catch((e) => setError(e instanceof Error ? e.message : "Products could not be loaded."));
  }, [session.data?.user, session.isPending]);
  async function review(product: AdminProduct, status: "approved" | "rejected") {
    const reason = status === "rejected" ? window.prompt("Why is this product being rejected?")?.trim() : undefined;
    if (status === "rejected" && !reason) return;
    setBusyId(product._id); setError("");
    try {
      const response = await authenticatedFetch(`/products/admin/${encodeURIComponent(product._id)}/review`, { method: "PATCH", body: JSON.stringify({ status, reason }) });
      const body = await response.json() as { message?: string };
      if (!response.ok) throw new Error(body.message ?? "Review could not be saved.");
      setProducts((items) => items.map((item) => item._id === product._id ? { ...item, status, rejectionReason: reason ?? null } : item));
    } catch (e) { setError(e instanceof Error ? e.message : "Review could not be saved."); }
    finally { setBusyId(""); }
  }
  if (session.isPending) return <main className="container" style={{ paddingBlock: 40 }}>Loading products…</main>;
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (!session.data?.user || role !== "admin") return <main className="empty-page"><div><h1 style={{ fontSize: "2.4rem" }}>Admin access required</h1><Link className="button" href="/unauthorized">Access details</Link></div></main>;
  return <main className="container" style={{ paddingBlock: 44 }}><span className="eyebrow">Platform administration</span><h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Product moderation</h1><p style={{ color: "var(--muted)" }}>Review submissions before they appear in the public catalog.</p>
    {error && <p role="alert" className="form-error">{error}</p>}
    {products.length ? <div className="application-list">{products.map((product) => <article className="application-card" key={product._id}><div className="application-top"><div><h2>{product.name}</h2><p>{product.category} · {product.sellerName} · ${product.price.toFixed(2)}</p></div><span className={`status-pill ${product.status}`}>{product.status}</span></div>{product.rejectionReason && <p>Seller note: {product.rejectionReason}</p>}{product.status === "pending" && <div className="decision-actions"><button className="button" disabled={Boolean(busyId)} onClick={() => void review(product,"approved")}>Approve</button><button className="button reject-button" disabled={Boolean(busyId)} onClick={() => void review(product,"rejected")}>Reject with reason</button></div>}</article>)}</div> : !error && <div className="empty-page" style={{ minHeight: 240 }}><div><h2>No products submitted</h2><p>New products will appear here for review.</p></div></div>}
  </main>;
}

