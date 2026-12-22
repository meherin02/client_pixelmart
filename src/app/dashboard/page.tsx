"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

type Role = "buyer" | "seller" | "admin";
export default function DashboardRedirectPage() {
  const router = useRouter();
  const session = authClient.useSession();
  const user = session.data?.user as ({ role?: Role } | undefined);

  useEffect(() => {
    if (!session.isPending && !user) router.replace("/login?next=%2Fdashboard");
    if (user?.role && ["buyer", "seller", "admin"].includes(user.role)) router.replace(`/dashboard/${user.role}`);
    else if (user && !session.isPending) router.replace("/unauthorized");
  }, [router, session.isPending, user]);

  return <main className="empty-page" aria-live="polite"><div><span className="eyebrow">Your workspace</span><h1 style={{ fontSize: "2.4rem" }}>{session.isPending ? "Checking your session…" : "Opening your dashboard…"}</h1><p>We’ll take you to the right place for your account.</p><Link href="/" className="button">Return home</Link></div></main>;
}

