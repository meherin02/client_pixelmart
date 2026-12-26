"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { authJson } from "@/lib/auth-api";
import { formatDate } from "@/lib/types";
import type { Profile } from "@/lib/types";

export function ProfileForm({ roleTitle }: { roleTitle: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void authJson<{ user: Profile }>("/profile/me")
      .then(({ user }) => {
        setProfile(user); setName(user.name); setImage(user.image ?? "");
        setPhone(user.phone ?? ""); setBio(user.bio ?? "");
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Could not load your profile."));
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await authJson("/profile/me", {
        method: "PATCH",
        body: JSON.stringify({ name, image: image || null, phone, bio }),
      });
      toast.success("Profile updated.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update your profile."); }
    finally { setBusy(false); }
  }

  return (
    <div className="dash-panels" style={{ gridTemplateColumns: "1.2fr 0.8fr" }}>
      <form className="card form-grid" style={{ gridTemplateColumns: "1fr" }} onSubmit={(e) => void submit(e)}>
        <h3>Edit your details</h3>
        <label className="field">Full name<input required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="field">Profile image URL <span className="hint">Direct link or imgbb upload</span><input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" /></label>
        <label className="field">Phone <span className="hint">(optional)</span><input maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <label className="field">Bio <span className="hint">(optional)</span><textarea maxLength={600} rows={4} value={bio} onChange={(e) => setBio(e.target.value)} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button" disabled={busy || !profile}>{busy ? "Saving…" : "Save changes"}</button>
      </form>
      <aside className="card" style={{ alignSelf: "start" }}>
        <h3>{roleTitle} account</h3>
        {profile ? (
          <div className="meta-list">
            <div><span>Name</span><strong>{profile.name}</strong></div>
            <div><span>Email</span><strong>{profile.email}</strong></div>
            <div><span>Role</span><span className={`pill ${profile.role}`}>{profile.role}</span></div>
            <div><span>Account status</span><span className={`pill ${profile.accountStatus}`}>{profile.accountStatus}</span></div>
            <div><span>Member since</span><strong>{formatDate(profile.createdAt)}</strong></div>
          </div>
        ) : <p className="loading-block">Loading account…</p>}
        <p className="optional" style={{ marginTop: 14 }}>Role and account status are managed by administrators and cannot be changed here.</p>
      </aside>
    </div>
  );
}
