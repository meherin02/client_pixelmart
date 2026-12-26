"use client";

import { useState } from "react";
import { Sparkles, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { apiGet, ApiError } from "@/lib/api";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

type AiResponse = { recommendations: Product[]; note: string };

export function AiRecommendations({ initialQuery }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AiResponse | null>(null);

  async function ask(event?: React.FormEvent, override?: string) {
    event?.preventDefault();
    const q = (override ?? query).trim();
    if (q.length < 3) { setError("Describe what you need in at least 3 characters."); return; }
    setLoading(true); setError("");
    try {
      const response = await apiGet<AiResponse>(`/ai/recommendations?q=${encodeURIComponent(q)}`);
      setResult(response);
    } catch (cause) {
      const message = cause instanceof ApiError ? cause.message : "AI recommendations are unavailable right now. Catalog search still works normally.";
      setError(message);
      setResult(null);
      toast.error(message);
    } finally { setLoading(false); }
  }

  return (
    <section className="ai-panel" aria-label="AI product recommendations">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div>
          <span className="eyebrow" style={{ color: "var(--accent)" }}><Sparkles size={13} /> AI discovery</span>
          <h3 style={{ marginTop: 7 }}>Not sure what to search? Ask PixelMart.</h3>
          <p className="text-muted" style={{ fontSize: "0.88rem", marginTop: 4 }}>Describe your project and we’ll pick from real approved listings.</p>
        </div>
        <form onSubmit={(e) => void ask(e)} style={{ display: "flex", gap: 8, flexWrap: "wrap", flex: "1 1 340px", maxWidth: 560 }}>
          <label htmlFor="ai-query" className="sr-only">Describe the product you need</label>
          <input id="ai-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. a clean portfolio for a design studio" style={{ flex: 1, minWidth: 200, minHeight: 44, borderRadius: 10, border: "1px solid var(--line)", padding: "0 12px", background: "#fff" }} />
          <button className="button" type="submit" disabled={loading}>{loading ? "Thinking…" : "Recommend"}</button>
        </form>
      </div>
      {loading && <div className="loading-block" aria-busy="true" role="status">Matching your request with approved marketplace products…</div>}
      {!loading && error && <p className="form-error" role="alert" style={{ marginTop: 16 }}>{error} <button type="button" className="link-accent" style={{ background: "none", border: 0, cursor: "pointer", textDecoration: "underline" }} onClick={() => void ask(undefined, query)}>Try again</button></p>}
      {!loading && result && (
        <div style={{ marginTop: 20 }}>
          <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--accent-strong)", display: "flex", alignItems: "center", gap: 7 }}>
            <RefreshCw size={14} /> {result.note}
          </p>
          {result.recommendations.length
            ? <div className="product-grid" style={{ marginTop: 16 }}>{result.recommendations.map((product) => <ProductCard key={product._id} product={product} />)}</div>
            : <p className="text-muted" style={{ marginTop: 12 }}>No approved products matched that request. Try broader wording or use the catalog filters below.</p>}
        </div>
      )}
    </section>
  );
}
