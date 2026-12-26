import Link from "next/link";

export default function PaymentFailedPage() {
  return (
    <main className="container page">
      <div className="empty-state" style={{ maxWidth: 640, marginInline: "auto" }}>
        <span className="eyebrow">Payment not completed</span>
        <h1 style={{ margin: "12px 0" }}>We couldn’t confirm your payment.</h1>
        <p className="text-muted">No download access has been granted for this order. Check your purchases to see the latest status, or start checkout again.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="button" href="/dashboard/buyer/purchases">View purchases</Link>
          <Link className="button secondary" href="/checkout">Try checkout again</Link>
        </div>
      </div>
    </main>
  );
}
