import Link from "next/link";

export default function NotFound() {
  return (
    <main className="empty-state" style={{ minHeight: "80vh", display: "grid", placeContent: "center", border: 0 }}>
      <span className="eyebrow">404 · Page not found</span>
      <h1 style={{ fontSize: "2.6rem", margin: "12px 0" }}>Looks like this page wandered off.</h1>
      <p className="text-muted">Try the marketplace to find what you were looking for.</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        <Link className="button" href="/explore">Explore products</Link>
        <Link className="button secondary" href="/">Go home</Link>
      </div>
    </main>
  );
}
