import Link from "next/link";

export default function PaymentCancelledPage() {
  return (
    <main className="container page">
      <div className="empty-state" style={{ maxWidth: 640, marginInline: "auto" }}>
        <span className="eyebrow">Checkout cancelled</span>
        <h1 style={{ margin: "12px 0" }}>No payment was taken.</h1>
        <p className="text-muted">You can return to the catalog whenever you're ready. Your basket is still here.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <Link className="button" href="/checkout">Back to checkout</Link>
          <Link className="button secondary" href="/explore">Explore products</Link>
        </div>
      </div>
    </main>
  );
}
