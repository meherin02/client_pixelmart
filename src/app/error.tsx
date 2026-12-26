"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="empty-state" style={{ minHeight: "80vh", display: "grid", placeContent: "center", border: 0 }} role="alert">
      <span className="eyebrow">Something went wrong</span>
      <h1 style={{ fontSize: "2.4rem", margin: "12px 0" }}>Let’s try that again.</h1>
      <p className="text-muted">This page hit an unexpected problem. You can retry or head back to the marketplace.</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        <button className="button" onClick={reset}>Retry</button>
        <Link className="button secondary" href="/">Return home</Link>
      </div>
    </main>
  );
}
