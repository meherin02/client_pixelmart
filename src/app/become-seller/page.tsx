"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

type Application = { storeName: string; storeDescription: string; portfolioUrl?: string; status: string; reviewReason?: string; submittedAt?: string };

export default function BecomeSellerPage() {
  const router = useRouter();
  const session = authClient.useSession();
  const [application, setApplication] = useState<Application | null>(null);
  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session.isPending) return;
    if (!session.data?.user) { router.replace("/login?next=%2Fbecome-seller"); return; }
    void authenticatedFetch("/seller-applications/mine").then(async (response) => {
      if (response.ok) {
        const body = await response.json() as { application: Application | null };
        setApplication(body.application);
      }
    }).catch(() => setMessage("We couldn’t check your application status. Please refresh and try again."));
  }, [router, session.data?.user, session.isPending]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await authenticatedFetch("/seller-applications", {
        method: "POST", body: JSON.stringify({ storeName, storeDescription, portfolioUrl }),
      });
      const body = await response.json() as { application?: Application; message?: string };
      if (!response.ok) throw new Error(body.message ?? "Application could not be submitted.");
      setApplication(body.application ?? null);
      setMessage("Your application is in. We’ll let you know when it has been reviewed.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Application could not be submitted."); }
    finally { setBusy(false); }
  }

  const role = (session.data?.user as { role?: string } | undefined)?.role;
  if (session.isPending) return <main className="empty-page"><p>Checking your account…</p></main>;
  if (role === "seller") return <main className="empty-page"><div><span className="eyebrow">Creator tools</span><h1 style={{ fontSize: "2.6rem" }}>You’re already a seller.</h1><p>Your creator workspace is ready.</p><Link className="button" href="/dashboard/seller">Open seller dashboard</Link></div></main>;

  return <main className="auth-page"><section className="auth-card">
    <span className="eyebrow">Make room for your work</span><h1>Become a seller</h1><p>Tell us about your store and the digital goods you want to share.</p>
    {application && <div className="application-status"><strong>Application: {application.status}</strong>{application.reviewReason && <p>Review note: {application.reviewReason}</p>}{application.status === "pending" && <p>Your application is waiting for admin review.</p>}</div>}
    {!application || application.status === "rejected" ? <form onSubmit={submit} className="stack-form">
      <label>Store name<input required minLength={2} maxLength={80} value={storeName} onChange={(e) => setStoreName(e.target.value)} /></label>
      <label>What will you create?<textarea required minLength={30} maxLength={1200} rows={5} value={storeDescription} onChange={(e) => setStoreDescription(e.target.value)} placeholder="Tell buyers what you make and what makes your store useful." /></label>
      <label>Portfolio link <span className="optional">(optional)</span><input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://…" /></label>
      {message && <p role="status" className="form-error">{message}</p>}
      <button className="button auth-submit" disabled={busy}>{busy ? "Sending application…" : application ? "Resubmit application" : "Send for review"}</button>
    </form> : message && <p role="status">{message}</p>}
  </section></main>;
}

