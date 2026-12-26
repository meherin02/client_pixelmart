"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { authJson } from "@/lib/auth-api";
import type { Role } from "@/lib/types";

export function useRoleGuard(expected: Role) {
  const session = authClient.useSession();
  const user = session.data?.user as { id?: string; role?: Role; name?: string; email?: string; image?: string } | undefined;
  return { pending: session.isPending, allowed: user?.role === expected, user };
}

export function useDashboardFetch<T>(path: string, enabled = true, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const load = useCallback(async () => {
    if (!enabled) { setLoading(false); return; }
    setLoading(true); setError("");
    try { setData(await authJson<T>(path)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load data."); }
    finally { setLoading(false); }
  }, [path, enabled, refreshKey, ...deps]);

  useEffect(() => { void load(); }, [load]);
  return { data, error, loading, reload: () => setRefreshKey((k) => k + 1) };
}
