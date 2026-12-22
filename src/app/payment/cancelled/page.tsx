import Link from "next/link";
export default function PaymentCancelledPage() { return <main className="empty-page"><div><span className="eyebrow">Checkout</span><h1 style={{ fontSize: "2.7rem" }}>Checkout was cancelled</h1><p>No payment confirmation was recorded. You can return to explore and try again.</p><Link className="button" href="/explore">Back to products</Link></div></main>; }

