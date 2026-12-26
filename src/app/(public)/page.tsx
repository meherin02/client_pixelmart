import Link from "next/link";
import { ArrowRight, BadgeCheck, Blocks, Download, ShieldCheck, Sparkles, Star } from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/types";
import type { Category, Product, Review } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { SearchForm } from "@/components/search-form";
import { Reveal } from "@/components/reveal";

type HomeData = {
  featured: Product[];
  trending: Product[];
  recentlyAdded: Product[];
  creators: Array<{ _id: string; sellerName: string; productCount: number; totalSales: number; image?: string; bio?: string }>;
  reviews: Array<{ _id: string; buyerName: string; rating: number; comment: string; createdAt: string; productName?: string; productId?: string }>;
  categories: Category[];
  stats: { products: number; creators: number };
};

const CATEGORY_ICONS: Record<string, string> = {
  layout: "▤", components: "⊞", code: "{ }", shapes: "◆", sparkles: "✦", book: "▣", slides: "▥",
};

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let data: HomeData | null = null;
  try { data = await apiGet<HomeData>("/catalog/home"); }
  catch { data = null; }

  const featured = data?.featured ?? [];
  const trending = data?.trending ?? [];
  const recent = data?.recentlyAdded ?? [];
  const creators = data?.creators ?? [];
  const reviews = data?.reviews ?? [];
  const categories = data?.categories ?? [];

  return (
    <main>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <Reveal>
            <span className="eyebrow">The curated digital shelf</span>
            <h1>Good ideas deserve <em>well-made tools.</em></h1>
            <p className="hero-lead">Discover templates, UI kits, source code, and creative assets published by independent makers. Verified purchases, private downloads, no guesswork.</p>
            <SearchForm />
            <div className="search-hints">
              <span>Try:</span>
              {["portfolio", "dashboard", "icons", "Figma"].map((term) => (
                <Link href={`/explore?q=${encodeURIComponent(term)}`} key={term}>{term}</Link>
              ))}
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 26 }}>
              <Link className="button" href="/explore">Explore products <ArrowRight size={16} /></Link>
              <Link className="button secondary" href="/become-seller" style={{ background: "transparent", color: "#eef5f3", borderColor: "rgba(255,255,255,.32)" }}>Start selling</Link>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="hero-art" aria-label="Preview collage of digital asset types" role="img">
              <div className="hero-frame one"><img src="/assets/covers/northlight.svg" alt="Website template cover" /></div>
              <div className="hero-frame two"><img src="/assets/covers/gridline.svg" alt="UI kit cover" /></div>
              <div className="hero-frame three"><img src="/assets/covers/orbit.svg" alt="Source code cover" /></div>
              <div className="hero-chip"><i /> 7 asset families · instant access</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Live marketplace counters */}
      <div className="container">
        <div className="stat-strip">
          <div><strong>{data?.stats.products ?? "—"}</strong><span>approved digital products</span></div>
          <div><strong>{data?.stats.creators ?? "—"}</strong><span>independent creators</span></div>
          <div><strong>100%</strong><span>verified purchase downloads</span></div>
        </div>
      </div>

      {/* Featured products */}
      <section className="section container">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Editor's picks</span><h2>Featured products</h2><p>Six approved listings chosen from real marketplace sales and quality signals.</p></div>
            <Link className="link-accent" href="/explore">Browse all products →</Link>
          </div>
        </Reveal>
        {featured.length ? <div className="product-grid">{featured.map((product) => <ProductCard key={product._id} product={product} />)}</div>
          : <div className="empty-state"><h3>The shelf is being stocked</h3><p>Approved products will appear here as soon as creators publish them.</p><Link className="button" href="/explore">Visit the catalog</Link></div>}
      </section>

      {/* Categories from active DB collection */}
      <section className="section" style={{ background: "var(--surface-alt)" }}>
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div><span className="eyebrow">Browse by craft</span><h2>What are you making?</h2><p>Filter the catalog by active asset categories.</p></div>
            </div>
          </Reveal>
          <div className="category-grid">
            {categories.map((category) => (
              <Link className="category-tile" key={category._id} href={`/explore?category=${encodeURIComponent(category.name)}`}>
                <span className="category-icon" aria-hidden="true">{CATEGORY_ICONS[category.icon] ?? "✦"}</span>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="section container">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Most popular</span><h2>Trending right now</h2><p>Ranked by verified sales across the marketplace.</p></div>
            <Link className="link-accent" href="/explore?sort=best-selling">See best sellers →</Link>
          </div>
        </Reveal>
        <div className="product-grid">{trending.slice(0, 6).map((product) => <ProductCard key={product._id} product={product} />)}</div>
      </section>

      {/* Featured creators */}
      <section className="section" style={{ background: "var(--surface-alt)" }}>
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div><span className="eyebrow">People behind the pixels</span><h2>Featured creators</h2><p>Public storefronts with approved product counts from the database.</p></div>
              <Link className="link-accent" href="/become-seller">Join as a creator →</Link>
            </div>
          </Reveal>
          <div className="creator-grid">
            {creators.map((creator) => (
              <Link className="creator-card" key={creator._id} href={`/creators/${encodeURIComponent(creator._id)}`}>
                {creator.image ? <img className="avatar" src={creator.image} alt={creator.sellerName} /> : <span className="avatar" aria-hidden="true">{creator.sellerName.slice(0, 2).toUpperCase()}</span>}
                <div>
                  <h3 style={{ display: "flex", alignItems: "center", gap: 6 }}>{creator.sellerName} <BadgeCheck size={16} color="var(--accent)" aria-label="Approved seller" /></h3>
                  <p>{creator.productCount} published {creator.productCount === 1 ? "product" : "products"} · {creator.totalSales} sales</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose PixelMart */}
      <section className="section container">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Built for trust</span><h2>Why choose PixelMart</h2><p>Every part of the journey is designed to be clear, safe, and fast.</p></div>
          </div>
        </Reveal>
        <div className="value-grid">
          {[
            [ShieldCheck, "Secure purchases", "Payments are initiated and verified by our Express backend through Stripe — never trusted from the browser."],
            [Download, "Instant private downloads", "Digital files stay in private storage. Short-lived download links are issued only to verified buyers."],
            [Blocks, "Creator-friendly selling tools", "Submit products, track sales and 90% net earnings, and manage your storefront from one dashboard."],
            [Sparkles, "Transparent product information", "See file type, size, rating, verified buyer reviews, and seller details before you buy."],
          ].map(([Icon, title, body]) => (
            <article className="value-card" key={title as string}>
              <span className="category-icon"><Icon size={20} /></span>
              <h3 style={{ marginTop: 14 }}>{title as string}</h3>
              <p>{body as string}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Customer reviews */}
      <section className="section" style={{ background: "var(--surface-alt)" }}>
        <div className="container">
          <Reveal>
            <div className="section-head">
              <div><span className="eyebrow">Verified buyer notes</span><h2>Customer reviews</h2><p>Real feedback from customers who completed a paid purchase.</p></div>
            </div>
          </Reveal>
          <div className="value-grid">
            {reviews.slice(0, 4).map((review) => (
              <article className="review-item" key={review._id}>
                <div className="review-top">
                  <strong>{review.buyerName}</strong>
                  <span className="review-stars"><Star size={13} style={{ display: "inline" }} /> {review.rating}/5</span>
                </div>
                <p style={{ color: "var(--muted)", marginTop: 10, fontSize: "0.9rem" }}>“{review.comment}”</p>
                {review.productId && <Link className="link-accent" style={{ fontSize: "0.8rem", display: "inline-block", marginTop: 12 }} href={`/product/${encodeURIComponent(review.productId)}`}>{review.productName} →</Link>}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Extra section 1: Recently added */}
      <section className="section container">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Fresh on the shelf</span><h2>Recently added</h2><p>The newest approved assets from our creators.</p></div>
            <Link className="link-accent" href="/explore?sort=newest">See all new →</Link>
          </div>
        </Reveal>
        <div className="product-grid">{recent.slice(0, 3).map((product) => <ProductCard key={product._id} product={product} />)}</div>
      </section>

      {/* Extra section 2: How it works + seller CTA */}
      <section className="section container">
        <Reveal>
          <div className="section-head">
            <div><span className="eyebrow">Simple by design</span><h2>How PixelMart works</h2><p>From discovery to download in three straightforward steps.</p></div>
          </div>
        </Reveal>
        <div className="steps-grid">
          {[
            ["01", "Find the right asset", "Search by name, creator, software, or asset type and filter by price, rating, and file format."],
            ["02", "Check out securely", "Review the server-calculated order summary and pay through Stripe with no hidden fees."],
            ["03", "Download & review", "Get a private, time-limited download link and leave a verified review once you've used it."],
          ].map(([n, title, body]) => (
            <article className="step-card" key={n}>
              <span className="step-number">{n}</span>
              <h3 style={{ marginTop: 10 }}>{title}</h3>
              <p style={{ color: "var(--muted)", marginTop: 8, fontSize: "0.9rem" }}>{body}</p>
            </article>
          ))}
        </div>
        <div className="banner" style={{ marginTop: 28 }}>
          <div><span className="eyebrow" style={{ color: "#86d8c9" }}>Sell your craft</span><h2 style={{ marginTop: 8 }}>Turn your files into a storefront.</h2><p>Apply in minutes, keep 90% of every verified sale, and let us handle checkout and private delivery.</p></div>
          <Link className="button" href="/become-seller">Become a seller <ArrowRight size={16} /></Link>
        </div>
      </section>
    </main>
  );
}
