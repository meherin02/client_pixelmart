import Link from "next/link";
import { apiGet } from "@/lib/api";
import { ReviewPanel } from "@/features/reviews/review-panel";

type Product = { _id: string; name: string; category: string; shortDescription: string; description: string; thumbnailUrl: string; previewImages: string[]; price: number; discountPrice?: number; sellerName: string; ratingAverage: number; fileType: string; fileSize: number; tags: string[]; };
export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let product: Product | null = null;
  try { const result = await apiGet<{ product: Product }>(`/products/${encodeURIComponent(id)}`); product = result.product; } catch { product = null; }
  if (!product) return <main className="empty-page"><div><span className="eyebrow">Product not available</span><h1 style={{ fontSize: "2.7rem" }}>This item isn’t on the shelf.</h1><p>It may have been removed or is waiting for approval.</p><Link className="button" href="/explore">Browse products</Link></div></main>;
  const price = product.discountPrice ?? product.price;
  return <main className="container" style={{ paddingBlock: 46 }}><Link href="/explore" style={{ color: "var(--accent)" }}>← Back to explore</Link>
    <section className="detail-grid"><div><div className="detail-image"><img src={product.thumbnailUrl} alt={`${product.name} cover`} /><span>{product.category}</span></div>{product.previewImages?.length > 0 && <div className="preview-row">{product.previewImages.map((image, index) => <img key={`${image}-${index}`} src={image} alt={`${product.name} preview ${index + 1}`} />)}</div>}</div>
      <div><span className="eyebrow">{product.category}</span><h1 style={{ fontSize: "clamp(2.2rem,5vw,3.5rem)" }}>{product.name}</h1><p className="detail-short">{product.shortDescription}</p><p>Created by <strong>{product.sellerName}</strong> · ★ {product.ratingAverage.toFixed(1)} / 5</p><div className="detail-price">{product.discountPrice !== undefined && <s>${product.price.toFixed(2)}</s>} ${price.toFixed(2)}</div><p className="detail-meta">{product.fileType} · {(product.fileSize / (1024 * 1024)).toFixed(1)} MB</p><div className="tag-row">{product.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><button className="button" disabled title="Checkout and verified payment are the next workflow phase">Purchase flow coming next</button></div>
    </section>
    <section className="section detail-description"><span className="eyebrow">Inside the download</span><h2>About this product</h2><p>{product.description}</p></section>
    <ReviewPanel productId={product._id} />
  </main>;
}

