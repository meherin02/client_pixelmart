import Link from "next/link";
import { apiGet } from "@/lib/api";
import type { CatalogResponse } from "@/features/catalog/catalog.types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const value = (input: string | string[] | undefined) => Array.isArray(input) ? input[0] : input;

function money(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

export default async function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of ["q", "category", "minPrice", "maxPrice", "minRating", "fileType", "sort", "page"]) {
    const v = value(params[key]);
    if (v) query.set(key, v);
  }
  const requestQuery = query.toString();
  let result: CatalogResponse | null = null;
  let error = "";
  try { result = await apiGet<CatalogResponse>(`/products${requestQuery ? `?${requestQuery}` : ""}`); }
  catch { error = "The catalog could not load. Check the API connection and try again."; }

  const current = Number(value(params.page) ?? 1) || 1;
  const pageLink = (page: number) => {
    const next = new URLSearchParams(query);
    next.set("page", String(page));
    return `/explore?${next.toString()}`;
  };

  return <div className="shell">
    <header className="site-header"><nav className="container nav-row" aria-label="Main navigation"><Link className="brand" href="/"><span className="brand-mark">P</span>pixelmart</Link><div className="nav-links"><Link href="/">Home</Link><Link href="/explore" aria-current="page">Explore products</Link><Link href="/become-seller">Become a seller</Link></div><Link className="button" href="/login">Sign in</Link></nav></header>
    <main className="container" style={{ paddingBlock: 52 }}>
      <span className="eyebrow">The creative shelf</span><h1 style={{ fontSize: "clamp(2.3rem, 5vw, 3.5rem)" }}>Explore products</h1>
      <form action="/explore" className="search-form" style={{ marginBottom: 26 }}><label htmlFor="catalog-search" className="sr-only">Search products</label><input id="catalog-search" name="q" defaultValue={value(params.q)} placeholder="Search names, descriptions, or tags"/><button className="button">Search</button></form>
      <form action="/explore" className="catalog-controls" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 24 }}>
        {value(params.q) && <input type="hidden" name="q" value={value(params.q)} />}
        <input aria-label="Category" name="category" placeholder="Category" defaultValue={value(params.category)} />
        <input aria-label="Minimum price" name="minPrice" type="number" min="0" step="0.01" placeholder="Min price" defaultValue={value(params.minPrice)} />
        <input aria-label="Maximum price" name="maxPrice" type="number" min="0" step="0.01" placeholder="Max price" defaultValue={value(params.maxPrice)} />
        <input aria-label="Minimum rating" name="minRating" type="number" min="0" max="5" step="0.5" placeholder="Min rating" defaultValue={value(params.minRating)} />
        <input aria-label="File type" name="fileType" placeholder="File type" defaultValue={value(params.fileType)} />
        <select aria-label="Sort products" name="sort" defaultValue={value(params.sort) ?? "newest"}><option value="newest">Recently added</option><option value="best-selling">Best selling</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select>
        <button className="button">Apply filters</button><Link className="button" href="/explore" style={{ background: "#e9e5f5", color: "var(--accent)" }}>Reset</Link>
      </form>
      {error ? <div className="empty-page" role="status"><div><h2>We couldn’t reach the catalog.</h2><p>{error}</p></div></div> : <>
        <p aria-live="polite" style={{ color: "var(--muted)" }}>{result?.pagination.total ?? 0} products</p>
        {result?.items.length ? <div className="product-grid">{result.items.map((product) => <article className="product-card" key={product._id}>
          <div className="product-art" aria-hidden="true"><span>{product.category}</span></div>
          <div className="product-copy"><span className="product-category">{product.category} · {product.fileType}</span><h2><Link href={`/product/${encodeURIComponent(product._id)}`}>{product.name}</Link></h2><p>{product.shortDescription}</p><div className="product-meta"><span>by {product.sellerName}</span><strong>{product.discountPrice ? <><s>{money(product.price)}</s> {money(product.discountPrice)}</> : money(product.price)}</strong></div><span className="rating">★ {product.ratingAverage.toFixed(1)} / 5</span><Link className="button" href={`/product/${encodeURIComponent(product._id)}`} style={{ marginTop: 12 }}>View details</Link></div>
        </article>)}</div> : <div className="empty-page" style={{ minHeight: 260 }}><div><h2>No products found yet</h2><p>Try a shorter search or clear a filter to see more of the shelf.</p></div></div>}
        {result && result.pagination.totalPages > 1 && <nav className="pagination" aria-label="Product pages"><Link aria-disabled={current <= 1} href={pageLink(Math.max(1, current - 1))}>← Previous</Link><span>Page {result.pagination.page} of {result.pagination.totalPages}</span><Link aria-disabled={current >= result.pagination.totalPages} href={pageLink(Math.min(result.pagination.totalPages, current + 1))}>Next →</Link></nav>}
      </>}
    </main>
    <footer className="site-footer"><div className="container footer-row"><Link className="brand" href="/"><span className="brand-mark">P</span>pixelmart</Link><div className="footer-links"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small>© {new Date().getFullYear()} PixelMart</small></div></footer>
  </div>;
}

