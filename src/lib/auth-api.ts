"use client";

import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";

export async function authenticatedFetch(path: string, init: RequestInit = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    toast.error("Your session has expired. Please sign in again.");
    await authClient.signOut();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.assign(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    }
    throw new Error("Your session could not be verified. Please sign in again.");
  }
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(`${API_URL}${path}`, { ...init, headers, credentials: "include" });
}

export async function authJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await authenticatedFetch(path, init);
  const body = await response.json().catch(() => null) as (T & { message?: string; code?: string }) | null;
  if (!response.ok) {
    const error = new Error(body?.message ?? `Request failed (${response.status})`) as Error & { status?: number; code?: string };
    error.status = response.status;
    error.code = body?.code;
    if (response.status === 403 && body?.code === "ACCOUNT_BLOCKED") {
      toast.error("Your account is blocked. Contact support for assistance.");
      await authClient.signOut();
      window.location.assign("/unauthorized?reason=blocked");
    }
    throw error;
  }
  return body as T;
}
