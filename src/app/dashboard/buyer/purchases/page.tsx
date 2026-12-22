"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type OrderItem = { productId: string; productName: string; unitAmount: number };
type Order = { _id: string; paymentStatus: string; orderStatus: string; totalAmount: number; currency: string; createdAt: string; items: OrderItem[] };
export default function BuyerPurchasesPage() {
  const session = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { if (!session.isPending && session.data?.user) void authenticatedFetch("/dashboard/buyer/purchases").then(async (r) => { const body = await r.json() as { orders?: Order[]; message?: string }; if (!r.ok) throw new Error(body.message); setOrders(body.orders ?? []); }).catch((e) => setError(e instanceof Error ? e.message : "Purchases could not load.")); }, [session.isPending, session.data?.user]);
  async function download(order: Order, item: OrderItem) {
    try { const response = await authenticatedFetch(`/dashboard/buyer/orders/${encodeURIComponent(order._id)}/products/${encodeURIComponent(item.productId)}/download`); const body = await response.json() as { downloadUrl?: string; message?: string }; if (!response.ok || !body.downloadUrl) throw new Error(body.message ?? "Download unavailable."); window.location.assign(body.downloadUrl); }
    catch (e) { setError(e instanceof Error ? e.message : "Download unavailable."); }
  }
  if (session.isPending) return <main className="container" style={{ paddingBlock: 40 }}>Loading purchases…</main>;
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (!session.data?.user || role !== "buyer") return <main className="empty-page"><div><h1 style={{ fontSize: "2.4rem" }}>Buyer access required</h1><Link className="button" href="/dashboard">Your dashboard</Link></div></main>;
  return <main className="container" style={{ paddingBlock: 42 }}><span className="eyebrow">Buyer dashboard</span><h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>My purchases</h1>{error && <p role="alert" className="form-error">{error}</p>}{orders.length ? <div className="application-list">{orders.map((order) => <article className="application-card" key={order._id}><div className="application-top"><div><h2>Order {order._id}</h2><p>{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} product(s)</p></div><span className={`status-pill ${order.paymentStatus}`}>{order.paymentStatus}</span></div><p>Total: ${(order.totalAmount / 100).toFixed(2)} {order.currency.toUpperCase()}</p>{order.items.map((item) => <div className="order-product" key={item.productId}><span>{item.productName}</span>{order.paymentStatus === "paid" && <button className="button" onClick={() => void download(order,item)}>Download</button>}</div>)}</article>)}</div> : !error && <div className="empty-page" style={{ minHeight: 250 }}><div><h2>No purchases yet</h2><p>Your paid orders and downloads will appear here.</p><Link className="button" href="/explore">Explore products</Link></div></div>}</main>;
}

