"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

export function PurchaseButton({ productId }: { productId: string }) {
  const router = useRouter();
  const session = authClient.useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function purchase() {
    if (!session.data?.user) { router.push(`/login?next=${encodeURIComponent(`/checkout?product=${productId}`)}`); return; }
    const role = (session.data.user as { role?: string }).role;
    if (role !== "buyer") { setError("Only buyer accounts can purchase products."); return; }
    setBusy(true); setError("");
    try {
      const response = await authenticatedFetch("/payments/checkout", { method: "POST", body: JSON.stringify({ productIds: [productId] }) });
      const body = await response.json() as { checkoutUrl?: string; message?: string };
      if (!response.ok || !body.checkoutUrl) throw new Error(body.message ?? "Checkout could not be started.");
      window.location.assign(body.checkoutUrl);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Checkout could not be started."); setBusy(false); }
  }
  return <div><button className="button" disabled={busy || session.isPending} onClick={() => void purchase()}>{busy ? "Opening secure checkout…" : "Buy now"}</button>{error && <p className="form-error" role="alert">{error}</p>}</div>;
}

