"use client";

import { useState } from "react";
import { Mail, MessageSquare, Shield } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General question");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    // No server mail transport is configured; open the user's mail client with a composed message.
    const subject = encodeURIComponent(`[PixelMart] ${topic} — ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name} <${email}>`);
    window.location.href = `mailto:support@pixelmart.example?subject=${subject}&body=${body}`;
    toast.success("Your mail app is opening with your message ready to send.");
    setBusy(false);
  }

  return (
    <main className="container page">
      <span className="eyebrow">Contact</span>
      <h1 style={{ marginTop: 10 }}>Let’s talk.</h1>
      <p className="text-muted" style={{ marginTop: 12, maxWidth: 620 }}>Questions about a purchase, a seller application, or a product listing? Reach out and our team will help.</p>
      <div className="split-panel" style={{ marginTop: 40 }}>
        <form className="card form-grid" style={{ gridTemplateColumns: "1fr" }} onSubmit={(e) => void submit(e)}>
          <label className="field">Your name<input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field">Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="field">Topic
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option>General question</option><option>Purchase or download help</option><option>Seller application</option><option>Report a listing or review</option>
            </select>
          </label>
          <label className="field">Message<textarea required minLength={10} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us how we can help…" /></label>
          <button className="button" disabled={busy}>{busy ? "Preparing message…" : "Send message"}</button>
        </form>
        <div className="list-stack">
          <article className="card"><span className="category-icon"><Mail size={19} /></span><h3 style={{ marginTop: 12 }}>Support</h3><p className="text-muted" style={{ marginTop: 6 }}>support@pixelmart.example</p></article>
          <article className="card"><span className="category-icon"><MessageSquare size={19} /></span><h3 style={{ marginTop: 12 }}>Creators</h3><p className="text-muted" style={{ marginTop: 6 }}>Applying to sell? Include your store details and portfolio link in your seller application.</p></article>
          <article className="card"><span className="category-icon"><Shield size={19} /></span><h3 style={{ marginTop: 12 }}>Payment security</h3><p className="text-muted" style={{ marginTop: 6 }}>PixelMart never stores card details. All payments are handled by Stripe and verified server-side.</p></article>
        </div>
      </div>
    </main>
  );
}
