"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type Overview = { purchases: number; totalSpentCents: number; downloadableProducts: number; reviews: number };
export default function BuyerDashboardPage() {
  const session = authClient.useSession();
  const [stats, setStats] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (!session.isPending && session.data?.user) void authenticatedFetch("/dashboard/buyer/overview").then(async (r) => { const body = await r.json() as Overview & { message?: string }; if (!r.ok) throw new Error(body.message); setStats(body); }).catch((e) => setError(e instanceof Error ? e.message : "Could not load dashboard.")); }, [session.isPending, session.data?.user]);
  if (session.isPending) return <main className="container" style={{ paddingBlock: 40 }}>Loading your dashboard…</main>;
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (!session.data?.user || role !== "buyer") return <main className="empty-page"><div><h1 style={{ fontSize: "2.4rem" }}>Buyer dashboard access required</h1><Link className="button" href="/dashboard">Go to your dashboard</Link></div></main>;
  const cards = [["Purchases", stats?.purchases ?? "—"], ["Amount spent", stats ? `$${(stats.totalSpentCents / 100).toFixed(2)}` : "—"], ["Downloads", stats?.downloadableProducts ?? "—"], ["Reviews", stats?.reviews ?? "—"]];
  return <main className="container" style={{ paddingBlock: 42 }}><span className="eyebrow">Your account</span><h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Buyer dashboard</h1><p style={{ color: "var(--muted)" }}>Your purchases and saved creative finds, all in one place.</p>{error && <p className="form-error">{error}</p>}<div className="dashboard-stats">{cards.map(([label,value]) => <article className="dashboard-stat" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div><div className="dashboard-link-grid"><Link className="tile" href="/dashboard/buyer/purchases"><strong>My purchases →</strong><span>View orders and access paid downloads.</span></Link><Link className="tile" href="/dashboard/buyer/reviews"><strong>My reviews →</strong><span>Manage feedback for products you purchased.</span></Link><Link className="tile" href="/dashboard/buyer/profile"><strong>My profile →</strong><span>Update your account details.</span></Link></div></main>;
}

