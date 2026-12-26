"use client";

import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/types";
import type { Review, Role } from "@/lib/types";

export function ReviewPanel({ productId }: { productId: string }) {
  const session = authClient.useSession();
  const user = session.data?.user as { id?: string; role?: Role } | undefined;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [mine, setMine] = useState<Review[]>([]);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const body = await apiGet<{ reviews: Review[] }>(`/reviews/product/${encodeURIComponent(productId)}`);
      setReviews(body.reviews);
    } catch { toast.error("Reviews couldn't load right now."); }
    finally { setLoading(false); }
    if (user?.role === "buyer") {
      try {
        const body = await authJson<{ reviews: Review[] }>("/reviews/mine");
        setMine(body.reviews.filter((r) => r.productId === productId));
      } catch { setMine([]); }
    } else setMine([]);
  }, [productId, user?.role]);

  useEffect(() => { void load(); }, [load]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      if (editing) {
        await authJson(`/reviews/${encodeURIComponent(editing)}`, { method: "PATCH", body: JSON.stringify({ rating: Number(rating), comment }) });
        toast.success("Review updated.");
      } else {
        await authJson(`/reviews/product/${encodeURIComponent(productId)}`, { method: "POST", body: JSON.stringify({ rating: Number(rating), comment }) });
        toast.success("Thanks for sharing your verified review!");
      }
      setEditing(null); setComment(""); setRating("5");
      await load();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save your review."); }
    finally { setBusy(false); }
  }

  async function remove(id: string) {
    try {
      await authJson(`/reviews/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await load();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not delete your review."); }
  }

  const own = mine[0];

  return (
    <section className="section reviews-block" aria-label="Verified customer reviews">
      <span className="eyebrow">Verified buyer notes</span>
      <h2 style={{ marginTop: 10 }}>Customer reviews</h2>
      <p className="text-muted" style={{ marginTop: 8 }}>Only buyers with a verified paid purchase can review this product.</p>

      {user?.role === "buyer" && (
        <form className="card review-form" onSubmit={(e) => void submit(e)} style={{ maxWidth: 760, marginTop: 22, display: "grid", gap: 14 }}>
          <h3>{editing ? "Edit your review" : "Write a review"}</h3>
          <label className="field">Rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
          </label>
          <label className="field">Your experience
            <textarea required minLength={10} maxLength={1200} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What was useful about this product?" />
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="button" disabled={busy}>{busy ? "Saving…" : editing ? "Update review" : "Submit review"}</button>
            {editing && <button type="button" className="button secondary" onClick={() => { setEditing(null); setComment(""); }}>Cancel</button>}
          </div>
        </form>
      )}

      {own && !editing && (
        <div className="card" style={{ maxWidth: 760, marginTop: 16, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div><strong>Your review</strong><p className="text-muted" style={{ fontSize: "0.88rem" }}>{own.rating}/5 · {own.comment}</p></div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="button small secondary" onClick={() => { setEditing(own._id); setRating(String(own.rating)); setComment(own.comment); }}>Edit</button>
            <button className="button small danger" onClick={() => void remove(own._id)}>Delete</button>
          </div>
        </div>
      )}

      {loading ? <p className="loading-block" aria-busy="true">Loading reviews…</p>
        : reviews.length ? <div className="review-list" style={{ maxWidth: 760 }}>
          {reviews.filter((r) => r.buyerId !== user?.id).map((review) => (
            <article className="review-item" key={review._id}>
              <div className="review-top">
                <strong>{review.buyerName}</strong>
                <span className="review-stars"><Star size={13} style={{ display: "inline" }} /> {review.rating} / 5 · {formatDate(review.createdAt)}</span>
              </div>
              <p style={{ color: "var(--muted)", marginTop: 10 }}>{review.comment}</p>
            </article>
          ))}
        </div> : <p className="text-muted" style={{ marginTop: 18 }}>No verified buyer reviews yet — be the first after purchase.</p>}
    </section>
  );
}
