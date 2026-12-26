import Link from "next/link";
import { ArrowLeft, Calendar, FileArchive, HardDrive, Layers, Star } from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate, money } from "@/lib/types";
import type { Product, Review } from "@/lib/types";
import { PurchasePanel } from "@/features/payments/purchase-button";
import { ReviewPanel } from "@/features/reviews/review-panel";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

type Detail = { product: Product; reviews: Review[]; related: Product[]; seller: { _id: string; name: string; image?: string; bio?: string } | null };
export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let detail: Detail | null = null;
  try { detail = await apiGet<Detail>(`/products/${encodeURIComponent(id)}`); }
  catch { detail = null; }

  if (!detail) return (
    <main className="container page">
      <div className="empty-state">
        <span className="eyebrow">Product unavailable</span>
        <h1 style={{ margin: "12px 0" }}>This item isn’t on the shelf.</h1>
        <p>It may have been archived or is still awaiting approval.</p>
        <Link className="button" href="/explore">Browse products</Link>
      </div>
    </main>
  );

  const { product, related, seller } = detail;
  const price = product.discountPrice ?? product.effectivePrice ?? product.price;
  const save = product.discountPrice !== undefined ? Math.round((1 - product.discountPrice / product.price) * 100) : 0;

  return (
    <main className="container page">
      <Link href="/explore" className="link-accent" style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: "0.9rem" }}><ArrowLeft size={16} /> Back to explore</Link>

      <section className="detail-grid">
        <Reveal className="detail-main">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.thumbnailUrl} alt={`${product.name} cover`} />
          {product.previewImages?.length > 1 && (
            <div className="preview-row" aria-label="Additional previews">
              {product.previewImages.slice(0, 4).map((image, index) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${image}-${index}`} src={image} alt={`${product.name} preview ${index + 1}`} loading="lazy" />
              ))}
            </div>
          )}
        </Reveal>
        <Reveal delay={0.08}>
          <div className="detail-side">
            <span className="eyebrow">{product.category}</span>
            <h1 style={{ fontSize: "clamp(1.9rem, 4vw, 2.7rem)", marginTop: 10 }}>{product.name}</h1>
            <p className="text-muted" style={{ marginTop: 12, fontSize: "1.02rem" }}>{product.shortDescription}</p>
            <p style={{ marginTop: 14, fontSize: "0.9rem" }}>
              Created by <Link className="link-accent" href={`/creators/${encodeURIComponent(product.sellerId)}`}>{product.sellerName}</Link>
              {" · "}<span className="review-stars"><Star size={13} style={{ display: "inline" }} /> {(product.ratingAverage ?? 0).toFixed(1)} / 5 ({product.reviewCount ?? 0})</span>
            </p>
            <div className="detail-price">
              {product.discountPrice !== undefined && <s>{money(product.price)}</s>}
              <span>{money(price)}</span>
              {save > 0 && <span className="save-badge">Save {save}%</span>}
            </div>
            <PurchasePanel product={product} />
            <div className="meta-list">
              <div><span style={{ display: "flex", alignItems: "center", gap: 7 }}><FileArchive size={15} /> File type</span><strong>{product.fileType}</strong></div>
              <div><span style={{ display: "flex", alignItems: "center", gap: 7 }}><HardDrive size={15} /> File size</span><strong>{(product.fileSize / (1024 * 1024)).toFixed(1)} MB</strong></div>
              <div><span style={{ display: "flex", alignItems: "center", gap: 7 }}><Layers size={15} /> Asset type</span><strong>{product.assetType ?? product.category}</strong></div>
              <div><span>Verified sales</span><strong>{product.totalSales}</strong></div>
              {product.lastUpdatedAt && <div><span style={{ display: "flex", alignItems: "center", gap: 7 }}><Calendar size={15} /> Last updated</span><strong>{formatDate(product.lastUpdatedAt)}</strong></div>}
            </div>
            {product.software && product.software.length > 0 && <p className="optional">Compatible with: {product.software.join(", ")}</p>}
            <div className="tag-row">{product.tags.map((tag) => <span className="tag" key={tag}>#{tag}</span>)}</div>
            {seller?.bio && <div className="status-note" style={{ background: "var(--surface-alt)", color: "var(--ink-soft)" }}><strong>About {seller.name}</strong><p style={{ marginTop: 5, fontSize: "0.86rem" }}>{seller.bio}</p></div>}
          </div>
        </Reveal>
      </section>

      <section className="section" style={{ maxWidth: 860 }}>
        <span className="eyebrow">Inside the download</span>
        <h2 style={{ marginTop: 10 }}>About this product</h2>
        <p className="text-muted" style={{ marginTop: 16, whiteSpace: "pre-wrap", lineHeight: 1.8 }}>{product.description}</p>
      </section>

      <ReviewPanel productId={product._id} />

      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><div><span className="eyebrow">Keep exploring</span><h2>More in {product.category}</h2></div><Link className="link-accent" href={`/explore?category=${encodeURIComponent(product.category)}`}>View category →</Link></div>
          <div className="product-grid">{related.slice(0, 3).map((item) => <ProductCard key={item._id} product={item} />)}</div>
        </section>
      )}
    </main>
  );
}
