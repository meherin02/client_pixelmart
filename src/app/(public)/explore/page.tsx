import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { apiGet } from "@/lib/api";
import type { Category, Pagination, Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { AiRecommendations } from "@/components/ai-recommendations";
import { Reveal } from "@/components/reveal";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const val = (input: string | string[] | undefined) => (Array.isArray(input) ? input[0] : input) ?? "";

type CatalogResponse = { items: Product[]; pagination: Pagination };
type Facets = { categories: Category[]; fileTypes: string[]; priceRange: { min: number; max: number } };

const FILTER_KEYS = ["q", "category", "minPrice", "maxPrice", "minRating", "fileType", "sort"] as const;
export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const current: Record<string, string> = {};
  for (const key of FILTER_KEYS) if (val(params[key])) current[key] = val(params[key]);
  const query = new URLSearchParams(current);
  const apiQuery = new URLSearchParams(query);
  apiQuery.set("page", String(Math.max(1, Number(val(params.page)) || 1)));
  apiQuery.set("limit", "9");

  let result: CatalogResponse | null = null;
  let facets: Facets | null = null;
  let error = "";
  try {
    [result, facets] = await Promise.all([
      apiGet<CatalogResponse>(`/products?${apiQuery.toString()}`),
      apiGet<Facets>("/catalog/facets"),
    ]);
  } catch { error = "We couldn't load the catalog right now. Check the API connection and try again."; }

  const pageLink = (page: number) => {
    const next = new URLSearchParams(apiQuery);
    next.set("page", String(page));
    return `/explore?${next.toString()}`;
  };
  const hiddenFields = (omit: string[]) => FILTER_KEYS.filter((k) => !omit.includes(k) && current[k])
    .map((k) => <input type="hidden" name={k} value={current[k]} key={k} />);

  return (
    <main className="container page">
      <Reveal>
        <span className="eyebrow">The creative shelf</span>
        <h1 style={{ marginTop: 10 }}>Explore products</h1>
        <p className="text-muted" style={{ marginTop: 10, maxWidth: 640 }}>Search by product name, creator, software, or asset type. Combine filters and sorting — everything is computed on the server.</p>
      </Reveal>

      <div style={{ marginBlock: 28 }}>
        <AiRecommendations initialQuery={current.q} />
      </div>

      {/* Search box (preserves active filters) */}
      <form action="/explore" className="search-form" role="search" style={{ maxWidth: "100%", marginBottom: 24 }}>
        {hiddenFields(["q"])}
        <Search size={18} color="#6e7d85" aria-hidden="true" />
        <label htmlFor="explore-search" className="sr-only">Search products</label>
        <input id="explore-search" name="q" defaultValue={current.q} placeholder="Search names, descriptions, tags, creators, software…" />
        <button className="button" type="submit">Search</button>
      </form>

      <div className="catalog-layout">
        {/* Filters */}
        <form action="/explore" className="filter-panel" aria-label="Catalog filters">
          {hiddenFields([])}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><SlidersHorizontal size={16} /> Filters</h3>
            <Link href="/explore" className="link-accent" style={{ fontSize: "0.8rem" }}>Reset</Link>
          </div>
          <label className="field">
            Category
            <select name="category" defaultValue={current.category ?? ""}>
              <option value="">All categories</option>
              {(facets?.categories ?? []).map((category) => <option key={category._id} value={category.name}>{category.name}</option>)}
            </select>
          </label>
          <div className="filter-row">
            <label className="field">Min price<input name="minPrice" type="number" min="0" step="0.01" defaultValue={current.minPrice} placeholder="0" /></label>
            <label className="field">Max price<input name="maxPrice" type="number" min="0" step="0.01" defaultValue={current.maxPrice} placeholder="Any" /></label>
          </div>
          <label className="field">
            Minimum rating
            <select name="minRating" defaultValue={current.minRating ?? ""}>
              <option value="">Any rating</option>
              <option value="3">3★ and up</option>
              <option value="4">4★ and up</option>
              <option value="4.5">4.5★ and up</option>
            </select>
          </label>
          <label className="field">
            File type
            <select name="fileType" defaultValue={current.fileType ?? ""}>
              <option value="">All formats</option>
              {(facets?.fileTypes ?? []).map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <button className="button full" type="submit">Apply filters</button>
        </form>

        {/* Results */}
        <div>
          <div className="catalog-bar">
            <p aria-live="polite" className="text-muted" style={{ fontSize: "0.9rem" }}>
              {error ? "Catalog unavailable" : `${result?.pagination.total ?? 0} approved products${current.q ? ` for “${current.q}”` : ""}`}
            </p>
            <form action="/explore" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {hiddenFields(["sort"])}
              <label htmlFor="sort" className="sr-only">Sort products</label>
              <select id="sort" name="sort" defaultValue={current.sort ?? "newest"}>
                <option value="newest">Recently added</option>
                <option value="best-selling">Best selling / Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest rated</option>
              </select>
              <button className="button small" type="submit">Sort</button>
            </form>
          </div>

          {error ? <div className="empty-state" role="alert"><h3>We couldn’t reach the catalog</h3><p>{error}</p></div>
            : result?.items.length ? <div className="product-grid">{result.items.map((product) => <ProductCard key={product._id} product={product} />)}</div>
              : <div className="empty-state"><h3>No matching products</h3><p>Try a shorter search term or clear some filters to see more of the shelf.</p><Link className="button" href="/explore">Clear all filters</Link></div>}

          {result && result.pagination.totalPages > 1 && (
            <nav className="pagination" aria-label="Product pages">
              <Link aria-disabled={result.pagination.page <= 1} href={pageLink(Math.max(1, result.pagination.page - 1))}>← Previous</Link>
              <span>Page {result.pagination.page} of {result.pagination.totalPages}</span>
              <Link aria-disabled={result.pagination.page >= result.pagination.totalPages} href={pageLink(Math.min(result.pagination.totalPages, result.pagination.page + 1))}>Next →</Link>
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
