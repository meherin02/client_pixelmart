"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { Review } from "@/lib/types";

export default function AdminReviewsPage() {
  const { pending, allowed } = useRoleGuard("admin");
  const { data, error, loading, reload } = useDashboardFetch<{ reviews: Review[] }>("/reviews/admin/all", allowed);
  const [busyId, setBusyId] = useState("");
  const reviews = data?.reviews ?? [];

  async function moderate(review: Review) {
    const reason = window.prompt(`Reason for removing ${review.buyerName}'s review (minimum 8 characters):`)?.trim();
    if (!reason || reason.length < 8) { toast.error("A moderation reason of at least 8 characters is required."); return; }
    setBusyId(review._id);
    try {
      await authJson(`/reviews/admin/${encodeURIComponent(review._id)}`, { method: "DELETE", body: JSON.stringify({ reason }) });
      toast.success("Review removed from public display.");
      reload();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not remove review."); }
    finally { setBusyId(""); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Platform administration" title="Review moderation" subtitle="Remove reviews that violate platform rules. A moderation reason is always required." />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading reviews…</p>
        : !reviews.length ? <DashEmpty title="No reviews yet" />
          : <div className="table-wrap"><table>
            <thead><tr><th>Reviewer</th><th>Product</th><th>Rating</th><th>Comment</th><th>Date</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{reviews.map((r) => (
              <tr key={r._id}>
                <td><strong>{r.buyerName}</strong></td>
                <td>{r.productName}</td>
                <td>{r.rating}/5</td>
                <td style={{ maxWidth: 340 }}>{r.comment}{r.moderationReason && <p className="optional" style={{ color: "var(--danger)" }}>Reason: {r.moderationReason}</p>}</td>
                <td>{formatDate(r.createdAt)}</td>
                <td><span className={`pill ${r.status}`}>{r.status}</span></td>
                <td>{r.status === "visible" && <button type="button" className="button small danger" disabled={busyId === r._id} onClick={() => void moderate(r)}>Remove</button>}</td>
              </tr>
            ))}</tbody>
          </table></div>}
    </>
  );
}
