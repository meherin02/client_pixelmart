"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/types";

export default function ProfileRedirectPage() {
  const router = useRouter();
  const session = authClient.useSession();
  useEffect(() => {
    if (session.isPending) return;
    const role = (session.data?.user as { role?: Role } | undefined)?.role;
    if (!session.data?.user) router.replace("/login?next=%2Fprofile");
    else router.replace(role ? `/dashboard/${role}/profile` : "/dashboard");
  }, [router, session.isPending, session.data?.user]);
  return <main className="loading-block" aria-busy="true">Opening your profile…</main>;
}
