"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import type { AccountStatus, Role } from "@/lib/types";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const passwordValid = password.length >= 6 && /[a-z]/.test(password) && /[A-Z]/.test(password);
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "true";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (name.trim().length < 2) { setError("Please enter your full name."); return; }
    if (!passwordValid) { setError("Password must be at least 6 characters with one uppercase and one lowercase letter."); return; }
    setBusy(true);
    const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password, ...(image.trim() ? { image: image.trim() } : {}) });
    setBusy(false);
    if (result.error) { setError(result.error.message ?? "We could not create your account. Please try again."); return; }
    toast.success("Account created! You're ready to explore PixelMart as a buyer.");
    const user = result.data?.user as { role?: Role; accountStatus?: AccountStatus } | undefined;
    const safeNext = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/dashboard") ? next : `/dashboard/${user?.role ?? "buyer"}`;
    router.replace(safeNext);
    router.refresh();
  }

  return (
    <form className="auth-card" onSubmit={(e) => void submit(e)}>
      <span className="eyebrow">Your creative shelf starts here</span>
      <h1>Create an account</h1>
      <p>Join as a buyer and discover digital goods made with care. Sellers are approved after an application.</p>
      <label className="field">Full name<input autoComplete="name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field">Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <label className="field">Profile photo URL <span className="hint">(direct link or imgbb upload)</span><input type="url" placeholder="https://…" value={image} onChange={(e) => setImage(e.target.value)} /></label>
      <label className="field">Password
        <input type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        <span className={`hint ${password && !passwordValid ? "form-error" : ""}`}>At least 6 characters, one uppercase and one lowercase letter.</span>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button full" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      {googleEnabled && <>
        <div className="auth-divider">or</div>
        <button type="button" className="button secondary full" onClick={() => void authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}>Continue with Google</button>
      </>}
      <p className="auth-footer">Already have an account? <Link className="link-accent" href="/login">Sign in</Link></p>
    </form>
  );
}

export default function RegisterPage() {
  return <main className="auth-page"><Suspense fallback={<p className="text-muted">Loading registration…</p>}><RegisterForm /></Suspense></main>;
}
