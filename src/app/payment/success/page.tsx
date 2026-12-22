"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authenticatedFetch } from "@/lib/auth-api";

function SuccessStatus() {
  const search = useSearchParams();
  const session = authClient.useSession();
  const sessionId = search.get("session_id");
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    if (!sessionId || session.isPending) return;
    if (!session.data?.user) { setStatus("signin"); return; }
    void authenticatedFetch(`/payments/session/${encodeURIComponent(sessionId)}`).then(async (response) => {
      const body = await response.json() as { order?: { paymentStatus: string }; message?: string };
      if (!response.ok) throw new Error(body.message ?? "Could not verify payment status.");
      setStatus(body.order?.paymentStatus === "paid" ? "paid" : "pending");
    }).catch(() => setStatus("error"));
  }, [session.data?.user, session.isPending, sessionId]);
  const content = status === "paid" ? ["Payment confirmed", "Your order is ready. You can find it in your purchases."] : status === "pending" ? ["Payment processing", "Your payment return is here, but confirmation is still being processed. Refresh this page shortly or check purchases."] : status === "signin" ? ["Sign in to verify", "Sign in with the account used for checkout to view payment confirmation."] : status === "error" ? ["Could not verify yet", "We couldn’t retrieve the order status. Check your purchases or try again shortly."] : ["Checking payment", "We’re checking the payment confirmation with PixelMart."];
  return <main className="empty-page"><div><span className="eyebrow">Checkout</span><h1 style={{ fontSize: "2.7rem" }}>{content[0]}</h1><p>{content[1]}</p><div className="decision-actions"><Link className="button" href="/dashboard/buyer/purchases">View purchases</Link><Link className="button" href="/explore" style={{ background: "#e9e5f5", color: "var(--accent)" }}>Keep exploring</Link></div></div></main>;
}
export default function PaymentSuccessPage() { return <Suspense fallback={<main className="empty-page">Checking payment…</main>}><SuccessStatus /></Suspense>; }

