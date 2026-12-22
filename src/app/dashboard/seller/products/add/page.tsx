"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

const categories = ["Website Templates", "UI Kits", "Source Code", "Graphics", "Illustrations", "E-books", "Presentation Templates"];
const allowed = new Set(["application/zip", "application/pdf", "application/octet-stream", "image/png", "image/jpeg", "image/webp"]);

export default function AddProductPage() {
  const router = useRouter();
  const session = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState({ name: "", category: categories[0], shortDescription: "", description: "", thumbnailUrl: "", previewImages: "", price: "", discountPrice: "", tags: "", fileType: "ZIP" });
  const update = (key: keyof typeof fields, val: string) => setFields((current) => ({ ...current, [key]: val }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      if (!file) throw new Error("Choose the digital product file first.");
      if (!allowed.has(file.type || "application/octet-stream")) throw new Error("Choose a ZIP, PDF, PNG, JPG, or WebP file.");
      if (file.size > 100 * 1024 * 1024) throw new Error("The file must be 100 MB or smaller.");
      const uploadResponse = await authenticatedFetch("/products/uploads", { method: "POST", body: JSON.stringify({ fileName: file.name, contentType: file.type || "application/octet-stream", size: file.size }) });
      const upload = await uploadResponse.json() as { key?: string; uploadUrl?: string; message?: string };
      if (!uploadResponse.ok || !upload.key || !upload.uploadUrl) throw new Error(upload.message ?? "Could not prepare the private upload.");
      const put = await fetch(upload.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file });
      if (!put.ok) throw new Error("The private file upload failed. Please try again.");
      const response = await authenticatedFetch("/products", { method: "POST", body: JSON.stringify({
        ...fields,
        previewImages: fields.previewImages.split(/\s*,\s*/).filter(Boolean),
        tags: fields.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        price: Number(fields.price), discountPrice: fields.discountPrice ? Number(fields.discountPrice) : undefined,
        fileKey: upload.key, fileSize: file.size,
      }) });
      const body = await response.json() as { message?: string };
      if (!response.ok) throw new Error(body.message ?? "Product could not be submitted.");
      setMessage("Product submitted for admin approval.");
      router.push("/dashboard/seller/products");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Product could not be submitted."); }
    finally { setBusy(false); }
  }

  if (session.isPending) return <main className="container" style={{ paddingBlock: 40 }}>Loading your seller workspace…</main>;
  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (!session.data?.user || role !== "seller") return <main className="empty-page"><div><h1 style={{ fontSize: "2.4rem" }}>Seller access required</h1><Link href="/become-seller" className="button">Apply to become a seller</Link></div></main>;

  return <main className="container" style={{ paddingBlock: 40 }}><span className="eyebrow">Creator workspace</span><h1 style={{ fontSize: "clamp(2rem,5vw,3rem)" }}>Add a product</h1><p style={{ color: "var(--muted)" }}>Your digital file stays private. Products go live after admin approval.</p>
    <form className="product-form" onSubmit={submit}>
      <label>Product name<input required minLength={3} maxLength={120} value={fields.name} onChange={(e) => update("name",e.target.value)} /></label>
      <label>Category<select value={fields.category} onChange={(e) => update("category",e.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
      <label>Short description<input required minLength={10} maxLength={180} value={fields.shortDescription} onChange={(e) => update("shortDescription",e.target.value)} /></label>
      <label>Full description<textarea required minLength={30} maxLength={6000} rows={6} value={fields.description} onChange={(e) => update("description",e.target.value)} /></label>
      <label>Thumbnail image URL<input type="url" required value={fields.thumbnailUrl} onChange={(e) => update("thumbnailUrl",e.target.value)} /></label>
      <label>Preview image URLs <span className="optional">(comma separated)</span><input value={fields.previewImages} onChange={(e) => update("previewImages",e.target.value)} /></label>
      <label>Private product file<input type="file" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} /><small className="optional">ZIP, PDF, PNG, JPG, WebP · up to 100 MB</small></label>
      <label>Regular price (USD)<input type="number" min="0" step="0.01" required value={fields.price} onChange={(e) => update("price",e.target.value)} /></label>
      <label>Discount price (optional)<input type="number" min="0" step="0.01" value={fields.discountPrice} onChange={(e) => update("discountPrice",e.target.value)} /></label>
      <label>Tags <span className="optional">(comma separated)</span><input value={fields.tags} onChange={(e) => update("tags",e.target.value)} /></label>
      <label>File type<input required value={fields.fileType} onChange={(e) => update("fileType",e.target.value)} /></label>
      {message && <p role="status" className="form-error">{message}</p>}
      <button className="button" disabled={busy}>{busy ? "Uploading securely…" : "Submit for approval"}</button>
    </form>
  </main>;
}

