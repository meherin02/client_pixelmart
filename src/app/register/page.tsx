"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const passwordValid = password.length >= 6 && /[a-z]/.test(password) && /[A-Z]/.test(password);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!passwordValid) { setError("Use at least 6 characters with one uppercase and one lowercase letter."); return; }
    setBusy(true);
    const result = await authClient.signUp.email({ name, email, password, ...(image ? { image } : {}) });
    setBusy(false);
    if (result.error) { setError(result.error.message ?? "We could not create your account. Please try again."); return; }
    router.replace("/dashboard");
    router.refresh();
  }

  return <main className="auth-page"><form className="auth-card" onSubmit={submit}>
    <span className="eyebrow">Your creative shelf starts here</span><h1>Create an account</h1><p>Join as a buyer and discover digital goods made with care.</p>
    <label>Name<input autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} /></label>
    <label>Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
    <label>Profile image URL <span className="optional">(optional)</span><input type="url" placeholder="https://…" value={image} onChange={(e) => setImage(e.target.value)} /></label>
    <label>Password<input type="password" autoComplete="new-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /><small className={password && !passwordValid ? "password-hint invalid" : "password-hint"}>At least 6 characters, including uppercase and lowercase letters.</small></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button auth-submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    <p className="auth-switch">Already have an account? <Link href="/login">Sign in</Link></p>
  </form></main>;
}

