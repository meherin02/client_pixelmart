"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";

type Application = {
  _id: string; userId: string; storeName: string; storeDescription: string; portfolioUrl?: string;
  status: "pending" | "approved" | "rejected"; submittedAt?: string; reviewReason?: string;
  user?: { name: string; email: string; role: string; image?: string };
};

export default function AdminSellerApplicationsPage() {
  const { pending, allowed } = useRoleGuard("admin");
  const { data, error, loading, reload } = useDashboardFetch<{ applications: Application[] }>("/seller-applications", allowed);
  const [busyId, setBusyId] = useState("");
  const items = data?.applications ?? [];

  async function decide(item: Application, decision: "approved" | "rejected") {
    let reason: string | undefined;
    if (decision === "rejected") {
      reason = window.prompt("Give the applicant a short reason for rejection.")?.trim();
      if (!reason) return;
    }
    setBusyId(item.userId);
    try {
      await authJson(`/seller-applications/${encodeURIComponent(item.userId)}`, { method: "PATCH", body: JSON.stringify({ decision, reason }) });
      toast.success(decision === "approved" ? `${item.storeName} approved — role changed to seller.` : `${item.storeName} application rejected.`);
      reload();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not update the application."); }
    finally { setBusyId(""); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Platform administration" title="Seller applications" subtitle="Review creator stores. Approval automatically changes the applicant's role to Seller." />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading applications…</p>
        : !items.length ? <DashEmpty title="No seller applications yet" description="New requests from buyers will appear here." />
          : <div className="list-stack">{items.map((item) => (
            <article className="card" key={item._id}>
              <div className="card-top">
                <div><h3>{item.storeName}</h3><p className="text-muted" style={{ marginTop: 5 }}>{item.user?.name ?? "Unknown"} · {item.user?.email ?? "—"} · {formatDate(item.submittedAt)}</p></div>
                <span className={`pill ${item.status}`}>{item.status}</span>
              </div>
              <p style={{ marginTop: 12 }}>{item.storeDescription}</p>
              {item.portfolioUrl && <p style={{ marginTop: 8 }}><a className="link-accent" href={item.portfolioUrl} target="_blank" rel="noreferrer">View portfolio ↗</a></p>}
              {item.reviewReason && <p className="optional" style={{ marginTop: 8 }}>Review note: {item.reviewReason}</p>}
              {item.status === "pending" && <div className="card-actions-row">
                <button className="button small" disabled={busyId === item.userId} onClick={() => void decide(item, "approved")}>{busyId === item.userId ? "Saving…" : "Approve seller"}</button>
                <button className="button small danger" disabled={busyId === item.userId} onClick={() => void decide(item, "rejected")}>Reject with reason</button>
              </div>}
            </article>
          ))}</div>}
    </>
  );
}
