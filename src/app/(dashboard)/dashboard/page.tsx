"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/types";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const session = authClient.useSession();
  useEffect(() => {
    if (session.isPending) return;
    const role = (session.data?.user as { role?: Role } | undefined)?.role;
    if (role) router.replace(`/dashboard/${role}`);
    else router.replace("/login");
  }, [router, session.isPending, session.data?.user]);
  return <main className="loading-block" aria-busy="true">Opening your workspace…</main>;
}
