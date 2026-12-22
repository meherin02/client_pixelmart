"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type Overview = { products: { total: number; approved: number; pending: number; rejected: number }; grossCents: number; commissionCents: number; netCents: number; sales: number; bestSelling: { _id: string; name: string; totalSales: number; price: number }[] };
export default function SellerDashboardPage() {
  const session = authClient.useSession();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (!session.isPending && session.data?.user) void authenticatedFetch("/dashboard/seller/overview").then(async (r) => { const body = await r.json() as Overview & { message?: string }; if (!r.ok) throw new Error(body.message); setData(body); }).catch((e) => setError(e instanceof Error ? e.message : "Dashboard could not load.")); }, [session.isPending, session.data?.user]);
  if (session.isPending) return <main className="container" style={{ paddingBlock: 40 }}>Loading seller dashboard…</main>;
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (!session.data?.user || role !== "seller") return <main className="empty-page"><div><h1 style={{ fontSize: "2.4rem" }}>Seller access required</h1><Link className="button" href="/become-seller">Seller application</Link></div></main>;
  const cards = [["Products", data?.products.total ?? "—"], ["Approved", data?.products.approved ?? "—"], ["Pending review", data?.products.pending ?? "—"], ["Paid sales", data?.sales ?? "—"], ["Gross sales", data ? `$${(data.grossCents/100).toFixed(2)}` : "—"], ["Estimated earnings", data ? `$${(data.netCents/100).toFixed(2)}` : "—"]];
  return <main className="container" style={{ paddingBlock: 42 }}><span className="eyebrow">Creator workspace</span><h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Seller dashboard</h1><p style={{ color: "var(--muted)" }}>Track your products and verified paid sales.</p>{error && <p className="form-error">{error}</p>}<div className="dashboard-stats">{cards.map(([label,value]) => <article className="dashboard-stat" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div><div className="dashboard-link-grid"><Link className="tile" href="/dashboard/seller/products/add"><strong>Add a product →</strong><span>Submit a digital product for review.</span></Link><Link className="tile" href="/dashboard/seller/products"><strong>My products →</strong><span>Check approval status and manage your catalog.</span></Link><Link className="tile" href="/dashboard/seller/sales"><strong>Sales & earnings →</strong><span>Review paid orders and commission.</span></Link></div></main>;
}

