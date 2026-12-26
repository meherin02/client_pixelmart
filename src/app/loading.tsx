export default function Loading() {
  return (
    <main className="empty-state" style={{ minHeight: "80vh", display: "grid", placeContent: "center", border: 0 }} aria-live="polite" aria-busy="true">
      <span className="eyebrow">PixelMart</span>
      <h1 style={{ fontSize: "2rem", margin: "12px 0" }}>Getting the shelf ready…</h1>
      <p className="text-muted">Please wait while this page loads.</p>
    </main>
  );
}
