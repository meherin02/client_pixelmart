import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

type SellerProfileResponse = {
  seller: { _id: string; name: string; image?: string; bio?: string; createdAt: string };
  store: { storeName?: string; storeDescription?: string } | null;
  products: Product[];
};
export const dynamic = "force-dynamic";

export default async function CreatorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let data: SellerProfileResponse | null = null;
  try { data = await apiGet<SellerProfileResponse>(`/profile/seller/${encodeURIComponent(id)}`); }
  catch { data = null; }
  if (!data) return <main className="container page"><div className="empty-state"><h3>Seller not found</h3><Link className="button" href="/explore">Explore products</Link></div></main>;

  const { seller, store, products } = data;
  return (
    <main className="container page">
      <Reveal>
        <div className="card" style={{ display: "flex", gap: 22, alignItems: "center", flexWrap: "wrap" }}>
          {seller.image ? <img className="avatar" style={{ width: 88, height: 88, fontSize: "1.5rem" }} src={seller.image} alt={seller.name} /> : <span className="avatar" style={{ width: 88, height: 88, fontSize: "1.5rem" }}>{seller.name.slice(0, 2).toUpperCase()}</span>}
          <div style={{ flex: 1, minWidth: 240 }}>
            <span className="eyebrow"><BadgeCheck size={14} /> Approved creator</span>
            <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)", marginTop: 8 }}>{store?.storeName ?? seller.name}</h1>
            <p className="text-muted" style={{ marginTop: 8 }}>{store?.storeDescription ?? seller.bio ?? "Independent creator on PixelMart."}</p>
            <p className="optional" style={{ marginTop: 10 }}>{products.length} approved {products.length === 1 ? "product" : "products"}</p>
          </div>
        </div>
      </Reveal>
      <section className="section">
        <div className="section-head"><div><span className="eyebrow">Storefront</span><h2>Published products</h2></div></div>
        {products.length ? <div className="product-grid">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          : <div className="empty-state"><h3>No approved products yet</h3><p>This creator is preparing their first release.</p></div>}
      </section>
    </main>
  );
}
