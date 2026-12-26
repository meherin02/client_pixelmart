"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ShieldAlert } from "lucide-react";

function Body() {
  const params = useSearchParams();
  const blocked = params.get("reason") === "blocked";
  return (
    <main className="container page">
      <div className="empty-state" style={{ maxWidth: 680, marginInline: "auto" }}>
        <span className="category-icon" style={{ marginInline: "auto" }}><ShieldAlert size={22} /></span>
        <span className="eyebrow" style={{ marginTop: 18 }}>{blocked ? "Account blocked" : "Access denied"}</span>
        <h1 style={{ margin: "12px 0" }}>{blocked ? "Your account is currently blocked" : "You don't have access to this area"}</h1>
        <p className="text-muted">
          {blocked
            ? "An administrator has restricted this account. Purchasing, selling, uploads, and dashboard access are unavailable until it is unblocked. Contact support if you believe this is a mistake."
            : "This page is reserved for a specific role, or your session has expired. Sign in with the right account or return to the marketplace."}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="button" href="/">Return home</Link>
          <Link className="button secondary" href="/contact">Contact support</Link>
          <Link className="button secondary" href="/login">Sign in</Link>
        </div>
      </div>
    </main>
  );
}

export default function UnauthorizedPage() {
  return <Suspense fallback={<main className="loading-block">Loading…</main>}><Body /></Suspense>;
}
