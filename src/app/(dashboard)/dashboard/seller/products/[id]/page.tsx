"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { formatDate, money } from "@/lib/types";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashHead } from "@/features/dashboard/ui";
import type { Product } from "@/lib/types";

export default function SellerProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { pending, allowed } = useRoleGuard("seller");
  const { data, error, loading } = useDashboardFetch<{ product: Product }>(`/products/seller/${encodeURIComponent(id)}`, allowed);
  if (pending || !allowed) return null;
  const p = data?.product;

  return (
    <>
      <DashHead eyebrow="Creator workspace" title={p?.name ?? "Product details"} subtitle="Your private submission details and moderation status." action={<Link className="button secondary" href="/dashboard/seller/products">Back to products</Link>} />
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <p className="loading-block" aria-busy="true">Loading product…</p> : !p ? <p className="empty-state">Product not found in your catalog.</p> : (
        <div className="split-panel" style={{ alignItems: "start" }}>
          <div className="card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.thumbnailUrl} alt={p.name} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: 12 }} />
            {p.previewImages?.length > 1 && <div className="preview-row">{p.previewImages.slice(0, 4).map((img, i) => <img key={`${img}-${i}`} src={img} alt={`${p.name} preview ${i + 1}`} />)}</div>}
          </div>
          <div className="card">
            <div className="card-top"><span className="eyebrow">{p.category}</span><span className={`pill ${p.status}`}>{p.status}</span></div>
            <h2 style={{ marginTop: 10, fontSize: "1.6rem" }}>{p.name}</h2>
            <p className="text-muted" style={{ marginTop: 10 }}>{p.shortDescription}</p>
            {p.rejectionReason && <p className="form-error" style={{ marginTop: 14 }}>Admin rejection reason: {p.rejectionReason}</p>}
            <div className="meta-list">
              <div><span>Regular price</span><strong>{money(p.price)}</strong></div>
              {p.discountPrice !== undefined && <div><span>Discount price</span><strong>{money(p.discountPrice)}</strong></div>}
              <div><span>File type</span><strong>{p.fileType}</strong></div>
              <div><span>File size</span><strong>{(p.fileSize / (1024 * 1024)).toFixed(1)} MB</strong></div>
              <div><span>Verified sales</span><strong>{p.totalSales}</strong></div>
              <div><span>Rating</span><strong>{(p.ratingAverage ?? 0).toFixed(1)} ★ ({p.reviewCount ?? 0})</strong></div>
              <div><span>Created</span><strong>{formatDate(p.createdAt)}</strong></div>
              <div><span>Last updated</span><strong>{formatDate(p.lastUpdatedAt)}</strong></div>
              <div><span>Version</span><strong>v{p.version ?? 1}</strong></div>
            </div>
            <div className="tag-row">{p.tags.map((t) => <span className="tag" key={t}>#{t}</span>)}</div>
            <div className="card-actions-row">
              <Link className="button" href={`/dashboard/seller/products/${p._id}/edit`}>Edit product</Link>
              {p.status === "approved" && <Link className="button secondary" href={`/product/${p._id}`}>View public listing</Link>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
