"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type ApplicationUser = { _id: string; name: string; email: string; sellerApplication: { storeName: string; storeDescription: string; portfolioUrl?: string; status: string; submittedAt?: string; reviewReason?: string } };

export default function AdminSellerApplicationsPage() {
  const session = authClient.useSession();
  const [items, setItems] = useState<ApplicationUser[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  useEffect(() => {
    if (session.isPending || !session.data?.user) return;
    void authenticatedFetch("/seller-applications").then(async (response) => {
      const body = await response.json() as { applications?: ApplicationUser[]; message?: string };
      if (!response.ok) throw new Error(body.message ?? "Applications could not be loaded.");
      setItems(body.applications ?? []);
    }).catch((e) => setError(e instanceof Error ? e.message : "Applications could not be loaded."));
  }, [session.data?.user, session.isPending]);

  async function decide(item: ApplicationUser, decision: "approved" | "rejected") {
    let reason: string | undefined;
    if (decision === "rejected") {
      reason = window.prompt("Give the applicant a short reason for rejection.")?.trim();
      if (!reason) return;
    }
    setBusyId(item._id); setError("");
    try {
      const response = await authenticatedFetch(`/seller-applications/${encodeURIComponent(item._id)}`, { method: "PATCH", body: JSON.stringify({ decision, reason }) });
      const body = await response.json() as { message?: string };
      if (!response.ok) throw new Error(body.message ?? "Could not update the application.");
      setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, sellerApplication: { ...entry.sellerApplication, status: decision, reviewReason: reason } } : entry));
    } catch (e) { setError(e instanceof Error ? e.message : "Could not update the application."); }
    finally { setBusyId(""); }
  }

  if (session.isPending) return <main className="container" style={{ paddingBlock: 40 }}>Loading applications…</main>;
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (!session.data?.user || role !== "admin") return <main className="empty-page"><div><h1 style={{ fontSize: "2.5rem" }}>Admin access required</h1><p>This page is only available to platform administrators.</p><Link className="button" href="/unauthorized">View access details</Link></div></main>;

  return <main className="container" style={{ paddingBlock: 44 }}><span className="eyebrow">Platform administration</span><h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Seller applications</h1><p style={{ color: "var(--muted)" }}>Review creator stores before granting seller access.</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {items.length ? <div className="application-list">{items.map((item) => <article className="application-card" key={item._id}>
      <div className="application-top"><div><h2>{item.sellerApplication.storeName}</h2><p>{item.name} · {item.email}</p></div><span className={`status-pill ${item.sellerApplication.status}`}>{item.sellerApplication.status}</span></div>
      <p>{item.sellerApplication.storeDescription}</p>
      {item.sellerApplication.portfolioUrl && <a href={item.sellerApplication.portfolioUrl} target="_blank" rel="noreferrer">View portfolio ↗</a>}
      {item.sellerApplication.reviewReason && <p className="optional">Previous review note: {item.sellerApplication.reviewReason}</p>}
      {item.sellerApplication.status === "pending" && <div className="decision-actions"><button className="button" disabled={Boolean(busyId)} onClick={() => void decide(item,"approved")}>{busyId === item._id ? "Saving…" : "Approve seller"}</button><button className="button reject-button" disabled={Boolean(busyId)} onClick={() => void decide(item,"rejected")}>Reject with reason</button></div>}
    </article>)}</div> : !error && <div className="empty-page" style={{ minHeight: 240 }}><div><h2>No seller applications yet</h2><p>New requests will appear here.</p></div></div>}
  </main>;
}

