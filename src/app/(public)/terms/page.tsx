export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <main className="container page" style={{ maxWidth: 900 }}>
      <span className="eyebrow">Legal</span>
      <h1 style={{ marginTop: 10 }}>Terms & Conditions</h1>
      <p className="text-muted" style={{ marginTop: 12 }}>Last updated: December 2026</p>
      <div className="list-stack" style={{ marginTop: 32 }}>
        <section className="card"><h3>1. Using PixelMart</h3><p className="text-muted" style={{ marginTop: 8 }}>You must provide accurate account information and keep your credentials safe. Accounts blocked by an administrator cannot access purchasing, selling, or dashboard features.</p></section>
        <section className="card"><h3>2. Creator listings</h3><p className="text-muted" style={{ marginTop: 8 }}>Products require administrator approval before appearing publicly. Sellers retain ownership of their work and grant buyers a non-exclusive license to use the purchased digital files. Platform commission is 10% of each verified sale.</p></section>
        <section className="card"><h3>3. Purchases and downloads</h3><p className="text-muted" style={{ marginTop: 8 }}>Order amounts are calculated on the server from current approved product prices. Download access is granted only after payment verification through Stripe.</p></section>
        <section className="card"><h3>4. Reviews and moderation</h3><p className="text-muted" style={{ marginTop: 8 }}>Only verified buyers may review a purchased product. Administrators may remove reviews that violate platform rules, with a recorded reason.</p></section>
        <section className="card"><h3>5. Availability</h3><p className="text-muted" style={{ marginTop: 8 }}>We work to keep the marketplace available, but digital delivery may be interrupted by maintenance or provider outages. Support is available via the Contact page.</p></section>
      </div>
    </main>
  );
}
