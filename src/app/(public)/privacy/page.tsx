export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <main className="container page" style={{ maxWidth: 900 }}>
      <span className="eyebrow">Legal</span>
      <h1 style={{ marginTop: 10 }}>Privacy Policy</h1>
      <p className="text-muted" style={{ marginTop: 12 }}>Last updated: December 2026</p>
      <div className="list-stack" style={{ marginTop: 32 }}>
        <section className="card"><h3>1. Information we collect</h3><p className="text-muted" style={{ marginTop: 8 }}>We store your account name, email, profile image, optional phone and bio, seller application details, product listings, purchase records, and reviews needed to operate PixelMart.</p></section>
        <section className="card"><h3>2. Payments</h3><p className="text-muted" style={{ marginTop: 8 }}>Card details are collected and processed by Stripe. PixelMart stores order totals, payment status, gateway, and transaction identifiers only — never full card numbers or CVV codes.</p></section>
        <section className="card"><h3>3. Private product files</h3><p className="text-muted" style={{ marginTop: 8 }}>Creator uploads are kept in private object storage. Short-lived download URLs are generated only for the verified buyer of an order.</p></section>
        <section className="card"><h3>4. Cookies and sessions</h3><p className="text-muted" style={{ marginTop: 8 }}>Better Auth uses secure session cookies to keep you signed in. You can end a session at any time with Logout.</p></section>
        <section className="card"><h3>5. Your choices</h3><p className="text-muted" style={{ marginTop: 8 }}>You may update permitted profile fields from your dashboard, manage your wishlist, and request account removal through support.</p></section>
      </div>
    </main>
  );
}
