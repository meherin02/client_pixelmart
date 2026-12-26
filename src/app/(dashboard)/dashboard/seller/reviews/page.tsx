"use client";

import { useMemo, useState } from "react";
import { Star } from "lucide-react";
import { formatDate } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashEmpty, DashHead } from "@/features/dashboard/ui";
import type { Review } from "@/lib/types";

export default function SellerReviewsPage() {
  const { pending, allowed } = useRoleGuard("seller");
  const { data, error, loading } = useDashboardFetch<{ reviews: Review[] }>("/reviews/seller/mine", allowed);
  const [product, setProduct] = useState("");
  const [rating, setRating] = useState("");
  const reviews = data?.reviews ?? [];
  const products = useMemo(() => [...new Map(reviews.map((r) => [r.productId, r.productName])).entries()], [reviews]);
  const filtered = reviews.filter((r) => (!product || r.productId === product) && (!rating || r.rating === Number(rating)));

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Customer reviews" subtitle="Reviews for your products. Sellers can read feedback but cannot edit or delete customer reviews." />
      <div className="catalog-bar" style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <label className="field" style={{ minWidth: 200 }}>Product
            <select value={product} onChange={(e) => setProduct(e.target.value)}><option value="">All products</option>{products.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
          </label>
          <label className="field" style={{ minWidth: 140 }}>Rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}><option value="">All ratings</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select>
          </label>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading reviews…</p>
        : !filtered.length ? <DashEmpty title="No matching reviews" description="Verified buyer feedback for your products will appear here." />
          : <div className="list-stack">{filtered.map((r) => (
            <article className="card" key={r._id}>
              <div className="card-top"><div><h3>{r.productName}</h3><p className="optional">{r.buyerName} · {formatDate(r.createdAt)}</p></div><span className="review-stars"><Star size={13} style={{ display: "inline" }} /> {r.rating}/5</span></div>
              <p className="text-muted" style={{ marginTop: 12 }}>{r.comment}</p>
            </article>
          ))}</div>}
    </>
  );
}
