import Link from "next/link";
import { BadgeCheck, HeartHandshake, Layers3, ShieldCheck } from "lucide-react";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <main className="container page">
      <span className="eyebrow">About PixelMart</span>
      <h1 style={{ marginTop: 10 }}>A marketplace built around craft and clarity.</h1>
      <p className="text-muted" style={{ marginTop: 16, maxWidth: 760, fontSize: "1.08rem" }}>
        PixelMart connects independent creators with people who need real, usable digital assets — website templates, UI kits, source code, graphics, illustrations, e-books, and presentation decks.
      </p>
      <div className="value-grid" style={{ marginTop: 40 }}>
        {[
          [BadgeCheck, "Reviewed before listing", "Every product is reviewed by an administrator before it appears in the public catalog."],
          [ShieldCheck, "Verified checkout", "Stripe handles card processing; our backend verifies webhooks before granting download access."],
          [HeartHandshake, "Creator-first economics", "Sellers keep 90% of every verified sale and manage their own storefront and analytics."],
          [Layers3, "Clear asset details", "File type, size, tags, compatible software, and verified reviews are visible up front."],
        ].map(([Icon, title, body]) => (
          <article className="value-card" key={title as string}>
            <span className="category-icon"><Icon size={20} /></span>
            <h3 style={{ marginTop: 14 }}>{title as string}</h3>
            <p>{body as string}</p>
          </article>
        ))}
      </div>
      <div className="banner" style={{ marginTop: 36 }}>
        <div><h2>Ready to find your next asset?</h2><p>Browse approved products from independent makers.</p></div>
        <Link className="button" href="/explore">Explore products</Link>
      </div>
    </main>
  );
}
