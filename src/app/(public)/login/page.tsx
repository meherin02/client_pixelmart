"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { AccountStatus, Role } from "@/lib/types";
import type { SessionUser } from "@/lib/types";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const result = await authClient.signIn.email({ email, password });
    if (result.error) {
      setBusy(false);
      setError(result.error.message ?? "We could not sign you in. Check your email and password.");
      return;
    }
    const user = result.data?.user as (SessionUser & { role?: Role; accountStatus?: AccountStatus }) | undefined;
    if (user?.accountStatus === "blocked") {
      await authClient.signOut();
      setBusy(false);
      router.replace("/unauthorized?reason=blocked");
      return;
    }
    toast.success(`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}!`);
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    router.replace(safeNext);
    router.refresh();
  }

  async function google() {
    const result = await authClient.signIn.social({ provider: "google", callbackURL: next.startsWith("/") ? next : "/dashboard" });
    if (result.error) toast.error(result.error.message ?? "Google sign-in could not be started.");
  }

  return (
    <form className="auth-card" onSubmit={(e) => void submit(e)}>
      <span className="eyebrow">Welcome back</span>
      <h1>Sign in to PixelMart</h1>
      <p>Pick up where your next good idea left off.</p>
      <label className="field">Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="field">Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      {googleEnabled && <>
        <div className="auth-divider">or continue with</div>
        <button type="button" className="button secondary full" onClick={() => void google()}>Continue with Google</button>
      </>}
      <p className="auth-footer">New to PixelMart? <Link className="link-accent" href={`/register${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link></p>
    </form>
  );
}

export default function LoginPage() {
  return <main className="auth-page"><Suspense fallback={<p className="text-muted">Loading sign in…</p>}><LoginForm /></Suspense></main>;
}
