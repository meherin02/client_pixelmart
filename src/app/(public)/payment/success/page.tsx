"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import { moneyFromCents } from "@/lib/types";

function SuccessStatus() {
  const search = useSearchParams();
  const session = authClient.useSession();
  const sessionId = search.get("session_id");
  const [status, setStatus] = useState<"checking" | "paid" | "pending" | "signin" | "error">("checking");
  const [amount, setAmount] = useState<{ totalAmount: number; currency: string } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const check = useCallback(async () => {
    if (!sessionId || session.isPending) return;
    if (!session.data?.user) { setStatus("signin"); return; }
    setStatus("checking");
    try {
      const body = await authJson<{ order: { paymentStatus: string; totalAmount: number; currency: string } }>(`/payments/session/${encodeURIComponent(sessionId)}`);
      setAmount({ totalAmount: body.order.totalAmount, currency: body.order.currency });
      setStatus(body.order.paymentStatus === "paid" ? "paid" : body.order.paymentStatus === "failed" ? "error" : "pending");
    } catch { setStatus("error"); }
  }, [session.data?.user, session.isPending, sessionId]);

  useEffect(() => { void check(); }, [check, attempt]);

  const content = status === "paid"
    ? ["Payment confirmed", `Your order${amount ? ` of ${moneyFromCents(amount.totalAmount, amount.currency)}` : ""} is verified. Your private downloads are ready in My Purchases.`]
    : status === "pending"
      ? ["Payment still processing", "Your payment return is here, but confirmation is still being processed. Refresh shortly or check My Purchases."]
      : status === "signin"
        ? ["Sign in to verify", "Sign in with the account used for checkout to view payment confirmation."]
        : status === "error"
          ? ["Could not verify yet", "We couldn't confirm the payment right now. Check your purchases or retry in a moment."]
          : ["Checking payment", "Verifying your payment with PixelMart and Stripe…"];

  return (
    <main className="container page">
      <div className="empty-state" style={{ maxWidth: 680, marginInline: "auto" }} aria-live="polite">
        <span className="eyebrow">Checkout</span>
        <h1 style={{ margin: "12px 0" }}>{content[0]}</h1>
        <p className="text-muted">{content[1]}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 20 }}>
          <Link className="button" href="/dashboard/buyer/purchases">View purchases</Link>
          <Link className="button secondary" href="/explore">Keep exploring</Link>
          {status === "pending" || status === "error" ? (
            <button className="button secondary" type="button" onClick={() => { setAttempt((n) => n + 1); toast.info("Checking payment status again…"); }}>Retry check</button>
          ) : null}
          {status === "signin" && <Link className="button secondary" href={`/login?next=${encodeURIComponent(`/payment/success?session_id=${sessionId ?? ""}`)}`}>Sign in</Link>}
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<main className="loading-block">Checking payment…</main>}><SuccessStatus /></Suspense>;
}
