"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type Review = { _id: string; buyerName: string; rating: number; comment: string; createdAt: string };
export function ReviewPanel({ productId }: { productId: string }) {
  const session = authClient.useSession();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { void fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"}/reviews/product/${encodeURIComponent(productId)}`).then((r) => r.json()).then((body: { reviews?: Review[] }) => setReviews(body.reviews ?? [])).catch(() => setMessage("Reviews couldn’t load right now.")); }, [productId]);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await authenticatedFetch(`/reviews/product/${encodeURIComponent(productId)}`, { method: "POST", body: JSON.stringify({ rating: Number(rating), comment }) });
      const body = await response.json() as { review?: Review; message?: string };
      if (!response.ok) throw new Error(body.message ?? "Review could not be submitted.");
      if (body.review) setReviews((items) => [body.review!, ...items]);
      setComment(""); setMessage("Thanks for sharing your experience.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Review could not be submitted."); }
    finally { setBusy(false); }
  }
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  return <section className="section reviews-block"><span className="eyebrow">Community notes</span><h2>Reviews</h2>
    {session.data?.user && role === "buyer" && <form className="review-form" onSubmit={submit}><label>Rating<select value={rating} onChange={(e) => setRating(e.target.value)}>{[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></label><label>Your review<textarea required minLength={10} maxLength={1200} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What was useful about this product?" /></label><button className="button" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button></form>}
    {message && <p role="status" className="review-message">{message}</p>}
    {reviews.length ? <div className="review-list">{reviews.map((review) => <article className="review-item" key={review._id}><div className="review-heading"><strong>{review.buyerName}</strong><span>★ {review.rating} / 5</span></div><p>{review.comment}</p></article>)}</div> : <p className="optional">No verified buyer reviews yet.</p>}
  </section>;
}

