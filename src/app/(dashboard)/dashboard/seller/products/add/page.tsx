"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiGet } from "@/lib/api";
import { authJson } from "@/lib/auth-api";
import { useRoleGuard } from "@/features/dashboard/use-dashboard-data";
import { DashHead } from "@/features/dashboard/ui";
import type { Category } from "@/lib/types";

const allowedTypes = new Set(["application/zip", "application/pdf", "application/octet-stream", "image/png", "image/jpeg", "image/webp"]);

export default function AddProductPage() {
  const router = useRouter();
  const { pending, allowed } = useRoleGuard("seller");
  const [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState({
    name: "", category: "", shortDescription: "", description: "", thumbnailUrl: "",
    previewImages: "", price: "", discountPrice: "", tags: "", fileType: "ZIP", software: "", assetType: "",
  });
  const update = (key: keyof typeof fields, val: string) => setFields((current) => ({ ...current, [key]: val }));

  useEffect(() => {
    void apiGet<{ categories: Category[] }>("/catalog/facets")
      .then((res) => setCategories(res.categories))
      .catch(() => setError("Active categories could not be loaded."));
  }, []);

  useEffect(() => {
    if (categories.length && !fields.category) update("category", categories[0].name);
  }, [categories, fields.category]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      if (!file) throw new Error("Choose the digital product file first.");
      const contentType = file.type || "application/octet-stream";
      if (!allowedTypes.has(contentType)) throw new Error("Choose a ZIP, PDF, PNG, JPG, or WebP file.");
      if (file.size > 100 * 1024 * 1024) throw new Error("The file must be 100 MB or smaller.");
      const upload = await authJson<{ key: string; uploadUrl: string }>("/products/uploads", {
        method: "POST", body: JSON.stringify({ fileName: file.name, contentType, size: file.size }),
      });
      const put = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": contentType }, body: file });
      if (!put.ok) throw new Error("The private file upload failed. Please try again.");
      await authJson("/products", {
        method: "POST",
        body: JSON.stringify({
          ...fields,
          previewImages: fields.previewImages.split(/[\s,]+/).filter(Boolean),
          tags: fields.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          software: fields.software.split(",").map((s) => s.trim()).filter(Boolean),
          assetType: fields.assetType.trim() || undefined,
          price: Number(fields.price),
          discountPrice: fields.discountPrice ? Number(fields.discountPrice) : undefined,
          fileKey: upload.key, fileSize: file.size,
        }),
      });
      toast.success("Product submitted for admin approval.");
      router.push("/dashboard/seller/products");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Product could not be submitted."); }
    finally { setBusy(false); }
  }

  if (pending || !allowed) return null;
  return (
    <>
      <DashHead eyebrow="Creator workspace" title="Add a product" subtitle="Your digital file stays in private storage. Admin approval is required before the listing goes live." action={<Link className="button secondary" href="/dashboard/seller/products">Back to products</Link>} />
      <form className="card form-grid" style={{ maxWidth: 880 }} onSubmit={(e) => void submit(e)}>
        <label className="field">Product name<input required minLength={3} maxLength={120} value={fields.name} onChange={(e) => update("name", e.target.value)} /></label>
        <label className="field">Category<select required value={fields.category} onChange={(e) => update("category", e.target.value)}>{categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}</select></label>
        <label className="field span-2">Short description<input required minLength={10} maxLength={180} value={fields.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} /></label>
        <label className="field span-2">Full description<textarea required minLength={30} maxLength={6000} rows={6} value={fields.description} onChange={(e) => update("description", e.target.value)} /></label>
        <label className="field">Thumbnail image URL<input type="url" required value={fields.thumbnailUrl} onChange={(e) => update("thumbnailUrl", e.target.value)} placeholder="https://…" /></label>
        <label className="field">Preview image URLs <span className="hint">(comma separated)</span><input value={fields.previewImages} onChange={(e) => update("previewImages", e.target.value)} /></label>
        <label className="field span-2">Private product file<input type="file" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} /><span className="hint">ZIP, PDF, PNG, JPG, WebP · up to 100 MB</span></label>
        <label className="field">Regular price (USD)<input type="number" min="0" step="0.01" required value={fields.price} onChange={(e) => update("price", e.target.value)} /></label>
        <label className="field">Discount price <span className="hint">(optional)</span><input type="number" min="0" step="0.01" value={fields.discountPrice} onChange={(e) => update("discountPrice", e.target.value)} /></label>
        <label className="field">Tags <span className="hint">(comma separated)</span><input value={fields.tags} onChange={(e) => update("tags", e.target.value)} placeholder="portfolio, figma, responsive" /></label>
        <label className="field">File type <span className="hint">(e.g. ZIP, FIG, PDF)</span><input required maxLength={30} value={fields.fileType} onChange={(e) => update("fileType", e.target.value)} /></label>
        <label className="field">Software <span className="hint">(comma separated, optional)</span><input value={fields.software} onChange={(e) => update("software", e.target.value)} /></label>
        <label className="field">Asset type <span className="hint">(optional)</span><input maxLength={60} value={fields.assetType} onChange={(e) => update("assetType", e.target.value)} /></label>
        {error && <p className="form-error span-2" role="alert">{error}</p>}
        <div className="span-2"><button className="button" disabled={busy}>{busy ? "Uploading securely…" : "Submit for approval"}</button></div>
      </form>
    </>
  );
}
