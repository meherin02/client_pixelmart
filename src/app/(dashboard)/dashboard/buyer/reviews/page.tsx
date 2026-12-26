"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate } from "@/lib/types";
import type { Order, Review } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";

export default function BuyerReviewsPage() {
  const { pending, allowed } = useRoleGuard("buyer");
  const { data: reviewData, error: reviewError, reload } = useDashboardFetch<{ reviews: Review[] }>("/reviews/mine", allowed);
  const { data: purchaseData } = useDashboardFetch<{ orders: Order[] }>("/dashboard/buyer/purchases?limit=50", allowed);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState<Review | null>(null);
  const [busy, setBusy] = useState(false);

  const reviews = reviewData?.reviews ?? [];
  const purchased = useMemo(() => {
    const map = new Map<string, string>();
    for (const order of purchaseData?.orders ?? []) {
      if (order.paymentStatus !== "paid") continue;
      for (const item of order.items) map.set(item.productId, item.productName);
    }
    return [...map.entries()];
  }, [purchaseData]);
  const reviewedIds = new Set(reviews.map((r) => r.productId));
  const eligible = purchased.filter(([id]) => !reviewedIds.has(id));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      if (editing) {
        await authJson(`/reviews/${encodeURIComponent(editing._id)}`, { method: "PATCH", body: JSON.stringify({ rating: Number(rating), comment }) });
        toast.success("Review updated.");
      } else {
        await authJson(`/reviews/product/${encodeURIComponent(productId)}`, { method: "POST", body: JSON.stringify({ rating: Number(rating), comment }) });
        toast.success("Verified review published.");
      }
      setEditing(null); setComment(""); setRating("5"); setProductId("");
      reload();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not save your review."); }
    finally { setBusy(false); }
  }

  async function remove(review: Review) {
    try {
      await authJson(`/reviews/${encodeURIComponent(review._id)}`, { method: "DELETE" });
      toast.success("Review deleted.");
      reload();
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Could not delete your review."); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Buyer workspace" title="My reviews" subtitle="Share feedback on products you've actually purchased." />
      {reviewError && <p className="form-error" role="alert">{reviewError}</p>}
      {(editing || eligible.length > 0) && (
        <form className="card form-grid" style={{ gridTemplateColumns: "1fr", maxWidth: 760, marginBottom: 26 }} onSubmit={(e) => void submit(e)}>
          <h3>{editing ? `Edit review for ${editing.productName}` : "Write a verified review"}</h3>
          {!editing && (
            <label className="field">Purchased product
              <select required value={productId} onChange={(e) => setProductId(e.target.value)}>
                <option value="">Choose a product…</option>
                {eligible.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          )}
          <label className="field">Rating<select value={rating} onChange={(e) => setRating(e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></label>
          <label className="field">Comment<textarea required minLength={10} maxLength={1200} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="button" disabled={busy}>{busy ? "Saving…" : editing ? "Update review" : "Publish review"}</button>
            {editing && <button type="button" className="button secondary" onClick={() => { setEditing(null); setComment(""); }}>Cancel</button>}
          </div>
        </form>
      )}
      {reviews.length ? <div className="list-stack">
        {reviews.map((review) => (
          <article className="card" key={review._id}>
            <div className="card-top">
              <div><h3>{review.productName ?? "Product"}</h3><p className="review-stars" style={{ marginTop: 6 }}>{review.rating}/5 · {formatDate(review.createdAt)}</p></div>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="button small secondary" onClick={() => { setEditing(review); setRating(String(review.rating)); setComment(review.comment); }}>Edit</button>
                <button type="button" className="button small danger" onClick={() => void remove(review)}>Delete</button>
              </div>
            </div>
            <p className="text-muted" style={{ marginTop: 12 }}>{review.comment}</p>
            {review.status === "removed" && <p className="form-error" style={{ marginTop: 10 }}>Removed by moderation: {review.moderationReason}</p>}
          </article>
        ))}
      </div> : <DashEmpty title="No reviews yet" description="Once you buy a product, you can leave a verified review here." href="/explore" linkText="Explore products" />}
    </>
  );
}
