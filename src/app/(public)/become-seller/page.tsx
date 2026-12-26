"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import type { Role } from "@/lib/types";

type Application = { storeName: string; storeDescription: string; portfolioUrl?: string; status: "pending" | "approved" | "rejected"; reviewReason?: string; submittedAt?: string };

export default function BecomeSellerPage() {
  const router = useRouter();
  const session = authClient.useSession();
  const user = session.data?.user as { role?: Role } | undefined;
  const [application, setApplication] = useState<Application | null>(null);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session.isPending) return;
    if (!user) { router.replace("/login?next=%2Fbecome-seller"); return; }
    void authJson<{ application: Application | null }>("/seller-applications/mine")
      .then((body) => setApplication(body.application))
      .catch(() => toast.error("We couldn't check your application status. Please refresh."))
      .finally(() => setLoading(false));
  }, [router, session.isPending, user]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      const body = await authJson<{ application: Application }>("/seller-applications", {
        method: "POST",
        body: JSON.stringify({ storeName, storeDescription, portfolioUrl }),
      });
      setApplication(body.application);
      toast.success("Application submitted for admin review.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Application could not be submitted."); }
    finally { setBusy(false); }
  }

  if (session.isPending || loading) return <main className="empty-state" aria-busy="true"><p>Checking your account…</p></main>;
  if (!user) return null;
  if (user.role === "seller" || user.role === "admin") return (
    <main className="container page"><div className="empty-state"><span className="eyebrow">Creator tools</span><h1 style={{ margin: "12px 0" }}>You already have seller access.</h1><p>Your creator workspace is ready.</p><Link className="button" href="/dashboard/seller">Open seller dashboard</Link></div></main>
  );

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="eyebrow">Make room for your work</span>
        <h1>Become a seller</h1>
        <p>Tell us about your store and the digital goods you want to share. Approved sellers keep 90% of every verified sale.</p>
        {application && (
          <div className="form-status">
            <strong>Application status: <span className={`pill ${application.status}`}>{application.status}</span></strong>
            {application.reviewReason && <p style={{ marginTop: 8 }}>Review note: {application.reviewReason}</p>}
            {application.status === "pending" && <p style={{ marginTop: 8 }}>Your application is waiting for an administrator to review it.</p>}
          </div>
        )}
        {application?.status !== "pending" ? (
          <form className="form-grid" style={{ gridTemplateColumns: "1fr" }} onSubmit={(e) => void submit(e)}>
            <label className="field">Store name<input required minLength={2} maxLength={80} value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="e.g. Studio Meridian" /></label>
            <label className="field">Store description<textarea required minLength={30} maxLength={1200} rows={5} value={storeDescription} onChange={(e) => setStoreDescription(e.target.value)} placeholder="Tell buyers what you make and what makes your store useful." /></label>
            <label className="field">Portfolio link <span className="hint">(optional)</span><input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://…" /></label>
            <button className="button full" disabled={busy}>{busy ? "Sending application…" : application ? "Resubmit application" : "Send for review"}</button>
          </form>
        ) : <p className="optional">You can check back here any time for your application status.</p>}
      </section>
    </main>
  );
}
