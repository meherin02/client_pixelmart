"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api";
import { authJson } from "@/lib/auth-api";
import { useRoleGuard, useDashboardFetch } from "@/features/dashboard/use-dashboard-data";
import { DashHead } from "@/features/dashboard/ui";
import type { Category, Product } from "@/lib/types";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { pending, allowed } = useRoleGuard("seller");
  const { data, loading } = useDashboardFetch<{ product: Product }>(`/products/seller/${encodeURIComponent(id)}`, allowed);
  const [categories, setCategories] = useState<Category[]>([]);
  const [fields, setFields] = useState({
    name: "", category: "", shortDescription: "", description: "", thumbnailUrl: "",
    previewImages: "", price: "", discountPrice: "", tags: "", fileType: "", software: "", assetType: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (key: keyof typeof fields, val: string) => setFields((c) => ({ ...c, [key]: val }));

  useEffect(() => { void apiGet<{ categories: Category[] }>("/catalog/facets").then((r) => setCategories(r.categories)).catch(() => undefined); }, []);
  useEffect(() => {
    const p = data?.product;
    if (!p) return;
    setFields({
      name: p.name, category: p.category, shortDescription: p.shortDescription, description: p.description,
      thumbnailUrl: p.thumbnailUrl, previewImages: p.previewImages.join(", "), price: String(p.price),
      discountPrice: p.discountPrice !== undefined ? String(p.discountPrice) : "", tags: p.tags.join(", "),
      fileType: p.fileType, software: (p.software ?? []).join(", "), assetType: p.assetType ?? "",
    });
  }, [data]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await authJson(`/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({
          ...fields,
          previewImages: fields.previewImages.split(/[\s,]+/).filter(Boolean),
          tags: fields.tags.split(",").map((t) => t.trim()).filter(Boolean),
          software: fields.software.split(",").map((s) => s.trim()).filter(Boolean),
          assetType: fields.assetType.trim() || undefined,
          price: Number(fields.price),
          discountPrice: fields.discountPrice ? Number(fields.discountPrice) : undefined,
        }),
      });
      toast.success("Product updated and sent for re-approval where required.");
      router.push("/dashboard/seller/products");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Product could not be updated."); }
    finally { setBusy(false); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Edit product" subtitle="Changing key product information returns the listing to pending admin review." action={<Link className="button secondary" href="/dashboard/seller/products">Back to products</Link>} />
      {loading ? <p className="loading-block" aria-busy="true">Loading product…</p> : (
        <form className="card form-grid" style={{ maxWidth: 880 }} onSubmit={(e) => void submit(e)}>
          <label className="field">Product name<input required minLength={3} maxLength={120} value={fields.name} onChange={(e) => update("name", e.target.value)} /></label>
          <label className="field">Category<select required value={fields.category} onChange={(e) => update("category", e.target.value)}>{categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}</select></label>
          <label className="field span-2">Short description<input required minLength={10} maxLength={180} value={fields.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} /></label>
          <label className="field span-2">Full description<textarea required minLength={30} maxLength={6000} rows={6} value={fields.description} onChange={(e) => update("description", e.target.value)} /></label>
          <label className="field">Thumbnail image URL<input type="url" required value={fields.thumbnailUrl} onChange={(e) => update("thumbnailUrl", e.target.value)} /></label>
          <label className="field">Preview image URLs<input value={fields.previewImages} onChange={(e) => update("previewImages", e.target.value)} /></label>
          <label className="field">Regular price (USD)<input type="number" min="0" step="0.01" required value={fields.price} onChange={(e) => update("price", e.target.value)} /></label>
          <label className="field">Discount price<input type="number" min="0" step="0.01" value={fields.discountPrice} onChange={(e) => update("discountPrice", e.target.value)} /></label>
          <label className="field">Tags<input value={fields.tags} onChange={(e) => update("tags", e.target.value)} /></label>
          <label className="field">File type<input required maxLength={30} value={fields.fileType} onChange={(e) => update("fileType", e.target.value)} /></label>
          <label className="field">Software<input value={fields.software} onChange={(e) => update("software", e.target.value)} /></label>
          <label className="field">Asset type<input value={fields.assetType} onChange={(e) => update("assetType", e.target.value)} /></label>
          {error && <p className="form-error span-2" role="alert">{error}</p>}
          <div className="span-2"><button className="button" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div>
        </form>
      )}
    </>
  );
}
