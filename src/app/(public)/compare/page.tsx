"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useCompareProducts, useMarketplace } from "@/components/marketplace-context";
import { money } from "@/lib/types";

export default function ComparePage() {
  const { compare, removeCompare, clearCompare } = useMarketplace();
  const products = useCompareProducts(compare);
  const rows: Array<[string, (p: typeof products[number]) => string]> = [
    ["Price", (p) => money(p.discountPrice ?? p.effectivePrice ?? p.price)],
    ["Category", (p) => p.category],
    ["File type", (p) => p.fileType],
    ["File size", (p) => `${(p.fileSize / (1024 * 1024)).toFixed(1)} MB`],
    ["Rating", (p) => `${(p.ratingAverage ?? 0).toFixed(1)} / 5`],
    ["Verified sales", (p) => String(p.totalSales)],
    ["Creator", (p) => p.sellerName],
    ["Tags", (p) => p.tags.join(", ") || "—"],
  ];

  return (
    <main className="container page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
        <div><span className="eyebrow">Side by side</span><h1 style={{ marginTop: 10 }}>Compare products</h1><p className="text-muted" style={{ marginTop: 8 }}>Up to three approved assets at once.</p></div>
        {products.length > 0 && <button type="button" className="button secondary small" onClick={clearCompare}>Clear all</button>}
      </div>
      {!products.length ? (
        <div className="empty-state" style={{ marginTop: 28 }}><h3>No products selected</h3><p>Use the scale icon on product cards to add up to three assets.</p><Link className="button" href="/explore">Browse products</Link></div>
      ) : (
        <div className="table-wrap" style={{ marginTop: 28 }}>
          <table>
            <thead><tr><th>Attribute</th>{products.map((p) => <th key={p._id}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}><Link href={`/product/${p._id}`} className="link-accent">{p.name}</Link><button type="button" className="icon-button" style={{ minWidth: 30, minHeight: 30 }} aria-label={`Remove ${p.name}`} onClick={() => removeCompare(p._id)}><X size={14} /></button></div></th>)}</tr></thead>
            <tbody>
              {rows.map(([label, fn]) => <tr key={label}><th>{label}</th>{products.map((p) => <td key={p._id}>{fn(p)}</td>)}</tr>)}
              <tr><th>Action</th>{products.map((p) => <td key={p._id}><Link className="button small" href={`/product/${p._id}`}>View details</Link></td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
