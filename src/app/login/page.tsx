"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const result = await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) { setError(result.error.message ?? "We could not sign you in. Check your details and try again."); return; }
    router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
    router.refresh();
  }

  return <form className="auth-card" onSubmit={submit}>
    <span className="eyebrow">Welcome back</span><h1>Sign in to PixelMart</h1><p>Pick up where your next good idea left off.</p>
    <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button auth-submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    <p className="auth-switch">New to PixelMart? <Link href="/register">Create an account</Link></p>
  </form>;
}

export default function LoginPage() {
  return <main className="auth-page"><Suspense fallback={<p>Loading sign in…</p>}><LoginForm /></Suspense></main>;
}

